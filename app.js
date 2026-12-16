/* eslint-disable @typescript-eslint/no-require-imports -- Passenger loads CommonJS. */
// Next's generated standalone server is the only HTTP server. Passenger binds
// the first listen() call to its managed Unix socket (automatic integration).
const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  throw new Error(
    "SCI PSRU requires Node.js >=22.13 with node:sqlite enabled.",
  );
}
process.chdir(__dirname);
process.env.NODE_ENV = "production";
process.env.HOSTNAME = "127.0.0.1";
const manifestPath = join(__dirname, "deployment.json");
if (!existsSync(manifestPath) || !existsSync(join(__dirname, "server.js"))) {
  throw new Error(
    "Incomplete standalone package. Use npm run deploy:zip and extract the entire ZIP.",
  );
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (
  manifest.platform !== process.platform ||
  manifest.arch !== process.arch ||
  manifest.node !== process.versions.node
) {
  throw new Error(
    "Deployment runtime mismatch. Rebuild for this OS, architecture and exact Node.js version.",
  );
}
if (!existsSync(join(__dirname, ".next", "BUILD_ID"))) {
  throw new Error(
    "Missing .next/BUILD_ID. Extract the complete standalone ZIP including dotfiles.",
  );
}
try {
  require("node:sqlite");
  require("sharp");
} catch {
  throw new Error(
    "Native dependency unavailable: confirm Node.js node:sqlite, CPU architecture and Linux glibc compatibility.",
  );
}
require("./server.js");
