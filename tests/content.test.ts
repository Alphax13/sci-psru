import { test } from "node:test";
import assert from "node:assert/strict";
import {
  plainText,
  safeOfficialUrl,
  wpPost,
  programSchema,
} from "../src/lib/validation/content";
import snapshot from "../src/config/programs.verified.json";
test("remote HTML is reduced to safe decoded plain text", () => {
  assert.equal(
    plainText(
      "<script>alert(1)</script><p>ข่าว &amp; กิจกรรม &#xE44;&#xE17;&#xE22;</p>",
    ),
    "ข่าว & กิจกรรม ไทย",
  );
  assert.equal(plainText("<img src=x onerror=alert(1)><b>Safe</b>"), "Safe");
});
test("remote URLs reject active protocols, offsite hosts, credentials and ports", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://science.psru.ac.th/a",
    "https://science.psru.ac.th.evil.com/a",
    "https://user:pass@science.psru.ac.th/a",
    "https://science.psru.ac.th:444/a",
    "https://127.0.0.1/a",
  ])
    assert.equal(safeOfficialUrl(url), null);
  assert.equal(
    safeOfficialUrl("https://science.psru.ac.th/news/test/"),
    "https://science.psru.ac.th/news/test/",
  );
});
test("WordPress contract rejects unpublished and malformed records", () => {
  assert.equal(wpPost.safeParse({ id: 1, status: "draft" }).success, false);
  assert.equal(wpPost.safeParse({ id: "1", status: "publish" }).success, false);
});
test("verified program snapshot contains no admission availability claims", () => {
  assert.ok(snapshot.items.length > 0);
  for (const item of snapshot.items) {
    const p = programSchema.parse(item);
    assert.equal(p.admissionStatus, "unknown");
    assert.ok(safeOfficialUrl(p.url));
    if (p.pdfUrl) assert.ok(safeOfficialUrl(p.pdfUrl, ["drive.google.com"]));
  }
  assert.equal(
    new Set(snapshot.items.map((p) => p.id)).size,
    snapshot.items.length,
  );
});
