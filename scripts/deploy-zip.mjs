import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const local = process.argv.includes("--local-validation");
const expected = process.env.HOSTING_NODE_VERSION;
if (!local && (process.platform !== "linux" || process.arch !== "x64"))
  throw Error(
    "Hosting ZIP requires Linux x64. Use the GitHub Actions workflow. --local-validation creates a separate NON-HOSTING artifact.",
  );
if (
  !local &&
  (!/^\d+\.\d+\.\d+$/.test(expected || "") ||
    expected !== process.versions.node)
)
  throw Error(
    "Set HOSTING_NODE_VERSION to the exact verified Passenger Node version and run that same Node version.",
  );
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13))
  throw Error("Node >=22.13 with node:sqlite required.");
if (!local && !process.report.getReport().header.glibcVersionRuntime)
  throw Error("This hosting package targets glibc Linux, not musl.");

const scratch = mkdtempSync(join(tmpdir(), "sci-deploy-"));
const stage = join(scratch, "package");
const extracted = join(scratch, "extracted");
const stagedZip = join(scratch, "sci-website-v2.zip");
const destination = join(
  root,
  "dist",
  ...(local ? ["local-validation"] : []),
  "sci-website-v2.zip",
);
function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { cwd: root, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(`${command} failed (${result.status})`);
}
try {
  // Build with no private defaults, no external sync, and explicit publication settings.
  const buildEnv = {
    ...process.env,
    STATIC_EXPORT: "false",
    SITE_URL: process.env.SITE_URL || "",
    SITE_INDEXABLE: process.env.SITE_INDEXABLE || "false",
    CMS_DATABASE: join(scratch, "build.sqlite"),
    CMS_ADMIN_HASH: "",
    FACEBOOK_PAGE_ACCESS_TOKEN: "",
    FACEBOOK_AUTO_SYNC: "false",
  };
  run(process.execPath, ["node_modules/next/dist/bin/next", "build"], buildEnv);
  const standalone = join(root, ".next", "standalone");
  if (!existsSync(join(standalone, "server.js")))
    throw Error("Standalone server missing");
  cpSync(standalone, stage, {
    recursive: true,
    dereference: true,
    filter: (source) =>
      !relative(standalone, source)
        .split(/[\\/]/)
        .some(
          (part) =>
            part.startsWith(".env") ||
            [".git", "cache", "data", "tests"].includes(part) ||
            /\.sqlite(?:-.*)?$/.test(part),
        ),
  });
  cpSync(join(root, "public"), join(stage, "public"), { recursive: true });
  cpSync(join(root, ".next", "static"), join(stage, ".next", "static"), {
    recursive: true,
  });
  for (const file of [
    "app.js",
    "src/lib/cms/schema.sql",
    "scripts/admin-setup.mjs",
    "scripts/export-sql.mjs",
  ]) {
    cpSync(join(root, file), join(stage, file), { recursive: false });
  }
  cpSync(join(root,".env.standalone.example"),join(stage,".env.example"));
  cpSync(join(root,"docs/DEPLOYMENT-STANDALONE.md"),join(stage,"DEPLOYMENT.md"));
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const manifest = {
    version: pkg.version,
    buildId: readFileSync(join(stage, ".next", "BUILD_ID"), "utf8").trim(),
    builtAt: new Date().toISOString(),
    platform: process.platform,
    arch: process.arch,
    node: process.versions.node,
    glibc: process.report.getReport().header.glibcVersionRuntime || null,
    hostingCandidate: !local,
    targetNodeProvided: !!expected && !local,
    siteUrl: buildEnv.SITE_URL || null,
    indexable: buildEnv.SITE_INDEXABLE === "true",
  };
  writeFileSync(
    join(stage, "deployment.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  // Run native bindings and HTTP flows from the isolated package, not the source tree.
  run(process.execPath, ["scripts/smoke-standalone.mjs", stage]);
  run(process.execPath, ["tests/cms-browser.mjs"], {
    ...process.env,
    STANDALONE_DIR: stage,
    FACEBOOK_AUTO_SYNC: "false",
  });
  // HTTP/browser checks may create image/fetch cache. Never ship that cache.
  rmSync(join(stage, ".next", "cache"), { recursive: true, force: true });
  const python =
    process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
  run(python, ["scripts/package-standalone.py", stage, stagedZip, extracted]);
  // Verify ZIP extraction, native modules and relocation a second time.
  run(process.execPath, ["scripts/smoke-standalone.mjs", extracted]);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(stagedZip, destination);
  cpSync(stagedZip + ".sha256", destination + ".sha256");
  writeFileSync(
    join(dirname(destination), "deployment.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  console.log(
    `Ready: ${relative(root, destination)}${local ? " (LOCAL VALIDATION ONLY; not a Linux hosting ZIP)" : ""}`,
  );
} finally {
  // Only delete the exact directory created above, never a user-provided target.
  if (dirname(resolve(scratch)) !== resolve(tmpdir()))
    throw Error("Unsafe temporary directory");
  rmSync(scratch, { recursive: true, force: true, maxRetries: 5 });
}
