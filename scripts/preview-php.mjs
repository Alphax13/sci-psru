import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

for (const file of [
  "backend/vendor/autoload.php",
  "backend/.env",
  "frontend/out/admin/index.html",
]) {
  if (!existsSync(file))
    throw new Error(`Missing ${file}. See README.md for local setup.`);
}
const php =
  process.env.PHP_BINARY ||
  (existsSync(".tools/php/php.exe") ? resolve(".tools/php/php.exe") : "php");
const address = "127.0.0.1:3088";
console.log(`Local Laravel CMS: http://${address}/admin/`);
const result = spawnSync(
  php,
  ["-S", address, "-t", "frontend/out", "scripts/php-preview-router.php"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      APP_URL: `http://${address}/sci-api`,
      FRONTEND_URL: `http://${address}`,
      CMS_PUBLIC_PREFIX: "/sci-api",
      SESSION_SECURE_COOKIE: "false",
    },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
