import { cpSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { normalizeStaticSegments } from "./normalize-static.mjs";
import nextEnv from "@next/env";
import { resolve } from "node:path";
nextEnv.loadEnvConfig(resolve("frontend"), false);
const run = (args) => {
  const r = spawnSync(process.execPath, args, {
    stdio: "inherit",
    env: {
      ...process.env,
      STATIC_EXPORT: "true",
      NEXT_PUBLIC_CMS_API_URL:
        process.env.NEXT_PUBLIC_CMS_API_URL || "/sci-api/api/v1",
    },
  });
  if (r.status !== 0) throw Error("Build failed");
};
run([
  "--conditions=react-server",
  "--import",
  "tsx",
  "scripts/prepare-php-seed.mts",
]);
cpSync("public", "frontend/public", { recursive: true });
run(["node_modules/next/dist/bin/next", "build", "frontend"]);
console.log(
  "Normalized static segments:",
  normalizeStaticSegments("frontend/out"),
);
writeFileSync(
  "frontend/out/.htaccess",
  `Options -Indexes -MultiViews
DirectoryIndex index.html
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule ^news/([0-9]+)/?$ /news/detail/?id=$1 [R=302,L,QSA]
</IfModule>
<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy 'camera=(), microphone=(), geolocation=(), autoplay=(self "https://www.youtube-nocookie.com")'
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://science.psru.ac.th; font-src 'self'; connect-src 'self'; frame-src 'self' https://www.youtube-nocookie.com/embed/x_nQ08CUACU; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"
${process.env.SITE_INDEXABLE === "true" ? "" : 'Header always set X-Robots-Tag "noindex, nofollow"'}
</IfModule>
`,
);
const origin = new URL(process.env.SITE_URL || "https://science.psru.ac.th")
  .origin;
const indexable = process.env.SITE_INDEXABLE === "true";
writeFileSync(
  "frontend/out/robots.txt",
  indexable
    ? "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /sci-api/\nAllow: /sci-api/api/v1/sitemap.xml\nSitemap: " +
        origin +
        "/sci-api/api/v1/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n",
);
writeFileSync(
  "frontend/out/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (indexable
      ? "<sitemap><loc>" +
        origin +
        "/sci-api/api/v1/sitemap.xml</loc></sitemap>"
      : "") +
    "</sitemapindex>",
);
