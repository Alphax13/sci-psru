import { spawnSync } from "node:child_process";
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { normalizeStaticSegments } from "./normalize-static.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const production = process.argv.includes("--production");
const result = spawnSync(
  process.execPath,
  [join(root, "node_modules/next/dist/bin/next"), "build"],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      STATIC_EXPORT: "true",
      SITE_URL: "https://science.psru.ac.th",
      SITE_INDEXABLE: production ? "true" : "false",
    },
  },
);
if (result.status !== 0) process.exit(result.status ?? 1);
if (!existsSync(join(root, "out/index.html")))
  throw new Error("Static export missing index.html");
console.log(`Normalized ${normalizeStaticSegments(join(root, "out"))} Windows segment payloads.`);
// Applied only inside the static directory. WordPress retains its own headers.
writeFileSync(
  join(root, "out/.htaccess"),
  `Options -Indexes
DirectoryIndex index.html
<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set X-Frame-Options "DENY"
Header always set Permissions-Policy 'camera=(), microphone=(), geolocation=(), autoplay=(self "https://www.youtube-nocookie.com")'
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://science.psru.ac.th; font-src 'self'; connect-src 'self' https://science.psru.ac.th; frame-src 'self' https://www.youtube-nocookie.com/embed/x_nQ08CUACU; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://sci-tech-research-portal.vercel.app; object-src 'none'"
${production ? "" : 'Header always set X-Robots-Tag "noindex, nofollow"'}
</IfModule>
`,
  "utf8",
);
writeFileSync(
  join(root, "out/build-info.json"),
  JSON.stringify(
    {
      builtAt: new Date().toISOString(),
      mode: "static",
      origin: "https://science.psru.ac.th",
      indexable: production,
    },
    null,
    2,
  ),
);
console.log(
  `Static export ready in out/ (${production ? "production" : "preview/noindex"}).`,
);
