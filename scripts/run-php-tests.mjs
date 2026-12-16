import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
const php =
  process.env.PHP_BINARY ||
  (process.platform === "win32" ? resolve(".tools/php/php.exe") : "php");
const result = spawnSync(php, ["artisan", "test", "--compact"], {
  cwd: "backend",
  stdio: "inherit",
  env: {
    ...process.env,
    APP_KEY: "base64:" + randomBytes(32).toString("base64"),
  },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
