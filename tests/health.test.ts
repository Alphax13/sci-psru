import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { GET } from "../src/app/api/health/route";
import { db } from "../src/lib/cms/db";

test("health returns sanitized 503 on database failure and recovers with valid storage", async () => {
  const folder = mkdtempSync(join(tmpdir(), "sci-health-"));
  const original = process.env.CMS_DATABASE;
  const log = console.error;
  const logs: unknown[][] = [];
  console.error = (...messages) => {
    logs.push(messages);
  };
  try {
    const blocked = join(folder, "not-a-directory");
    writeFileSync(blocked, "fixture");
    process.env.CMS_DATABASE = join(blocked, "private-path.sqlite");
    const failure = GET();
    assert.equal(failure.status, 503);
    assert.equal(failure.headers.get("cache-control"), "no-store");
    assert.deepEqual(await failure.json(), {
      status: "unavailable",
      database: "unavailable",
    });
    assert.equal(JSON.stringify(logs).includes(folder), false);
    process.env.CMS_DATABASE = join(folder, "health.sqlite");
    const success = GET();
    assert.equal(success.status, 200);
    assert.equal(success.headers.get("cache-control"), "no-store");
    assert.deepEqual(await success.json(), { status: "ok", database: "ok" });
    db().close();
  } finally {
    console.error = log;
    if (original === undefined) delete process.env.CMS_DATABASE;
    else process.env.CMS_DATABASE = original;
    rmSync(folder, { recursive: true, force: true });
  }
});
