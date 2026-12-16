import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

test("Passenger entry refuses incomplete or mismatched packages before starting a server", () => {
  const folder = mkdtempSync(join(tmpdir(), "sci-entry-"));
  try {
    cpSync("app.js", join(folder, "app.js"));
    const run = () =>
      spawnSync(process.execPath, [join(folder, "app.js")], {
        encoding: "utf8",
      });
    assert.match(run().stderr, /Incomplete standalone package/);
    writeFileSync(
      join(folder, "server.js"),
      "throw Error('Must never execute');",
    );
    mkdirSync(join(folder, ".next"));
    writeFileSync(join(folder, ".next/BUILD_ID"), "fixture");
    const runtime = {
      platform: process.platform,
      arch: process.arch,
      node: process.versions.node,
    };
    for (const mismatch of [
      { platform: "unsupported-os" },
      { arch: "unsupported-cpu" },
      { node: "0.0.0" },
    ]) {
      writeFileSync(
        join(folder, "deployment.json"),
        JSON.stringify({ ...runtime, ...mismatch }),
      );
      const result = run();
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Deployment runtime mismatch/);
      assert.doesNotMatch(result.stderr, /Must never execute/);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
