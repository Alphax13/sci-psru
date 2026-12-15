import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { normalizeStaticSegments } from "../scripts/normalize-static.mjs";

test("Windows static payload normalization preserves route directories and refuses conflicting data", () => {
  const root = mkdtempSync(join(tmpdir(), "sci-static-segments-"));
  try {
    const nested = join(root, "programs", "chemistry", "__next.programs", "$d$slug");
    mkdirSync(nested, { recursive:true });
    writeFileSync(join(nested,"__PAGE__.txt"), "verified-payload");
    assert.equal(normalizeStaticSegments(root),1);
    const flat = join(root,"programs","chemistry","__next.programs.$d$slug.__PAGE__.txt");
    assert.equal(readFileSync(flat,"utf8"),"verified-payload");
    assert.equal(normalizeStaticSegments(root),0);
    writeFileSync(flat,"conflicting-payload");
    assert.throws(() => normalizeStaticSegments(root), /collision/);
  } finally { rmSync(root,{ recursive:true }); }
});
