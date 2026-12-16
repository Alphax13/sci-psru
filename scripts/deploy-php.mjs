import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
const env = { ...process.env };
env.PHP_BINARY ??=
  process.platform === "win32" ? resolve(".tools/php/php.exe") : "php";
if (existsSync(".tools/cacert.pem"))
  env.COMPOSER_CAFILE ??= resolve(".tools/cacert.pem");
if (
  process.platform === "win32" &&
  existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
)
  env.TEST_BROWSER ??= "chrome";
const run = (binary, args) => {
  const r = spawnSync(binary, args, { env, stdio: "inherit" });
  if (r.error) throw r.error;
  if (r.status !== 0)
    throw Error("Deployment stopped: " + binary + " " + args.join(" "));
};
run(process.execPath, ["scripts/build-php.mjs"]);
run(process.execPath, ["scripts/run-php-tests.mjs"]);
run(process.execPath, ["tests/php-browser.mjs"]);
run(env.PYTHON || (process.platform === "win32" ? "python" : "python3"), [
  "scripts/package-php.py",
]);
run(env.PYTHON || (process.platform === "win32" ? "python" : "python3"), [
  "scripts/smoke-php-package.py",
]);
