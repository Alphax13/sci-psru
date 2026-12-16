import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { mkdtempSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";

const folder = resolve(process.argv[2] || ".next/standalone");
const require = createRequire(join(folder, "package.json"));
// Must resolve native dependencies from the package even outside the repository.
const sharp = require("sharp");
const photo = await sharp({
  create: { width: 2, height: 2, channels: 3, background: "#fff" },
})
  .webp()
  .toBuffer();
assert.ok(photo.length);
const { DatabaseSync } = require("node:sqlite");
const testDb = new DatabaseSync(":memory:");
assert.equal(testDb.prepare("SELECT 1 AS ok").get().ok, 1);
testDb.close();
const socket = createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
await new Promise((done) => socket.close(done));
const scratch = mkdtempSync(join(tmpdir(), "sci-smoke-"));
const url = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [join(folder, "app.js")], {
  cwd: folder,
  stdio: "inherit",
  env: {
    ...process.env,
    PORT: String(port),
    CMS_DATABASE: join(scratch, "smoke.sqlite"),
    CMS_ADMIN_HASH: "",
    FACEBOOK_AUTO_SYNC: "false",
    FACEBOOK_PAGE_ACCESS_TOKEN: "",
    RESEARCH_ENABLED: "false",
    SMART_TQF_ENABLED: "false",
    SITE_INDEXABLE: "false",
  },
});
const get = (path) => fetch(url + path, { signal: AbortSignal.timeout(10000) });
try {
  let ready = false;
  for (let n = 0; n < 100; n++) {
    if (server.exitCode !== null)
      throw Error("Standalone server exited before ready");
    if (
      await get("/api/health").then(
        (r) => r.status === 200,
        () => false,
      )
    ) {
      ready = true;
      break;
    }
    await sleep(200);
  }
  assert.ok(ready, "Health check did not become ready");
  const health = await get("/api/health");
  assert.equal(health.headers.get("cache-control"), "no-store");
  assert.deepEqual(await health.json(), { status: "ok", database: "ok" });
  for (const path of [
    "/",
    "/admin",
    "/news",
    "/programs",
    "/programs/chemistry",
    "/research",
    "/services",
    "/personnel",
    "/about/board",
    "/downloads",
    "/images/faculty-logo.png",
    "/robots.txt",
  ]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    await response.arrayBuffer();
  }
  const html = await (await get("/")).text();
  const asset = html.match(
    /(?:src|href)="([^"?]*\/_next\/static\/[^"?]+)(?:\?[^"]*)?"/,
  );
  assert.ok(asset, "Missing static assets in rendered HTML");
  assert.equal((await get(asset[1])).status, 200);
  assert.ok(readdirSync(join(folder, "public")).length);
  assert.ok(
    readFileSync(join(folder, "src/lib/cms/schema.sql"), "utf8").includes(
      "articles",
    ),
  );
  console.log("Standalone native/health/SSR/assets smoke checks passed");
} finally {
  if (server.exitCode === null) {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }
  rmSync(scratch, { recursive: true, force: true, maxRetries: 5 });
}
