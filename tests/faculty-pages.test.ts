import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { localFacultyPath } from "../src/config/faculty-routes";
import { sanitizeFacultyContent } from "../src/lib/validation/faculty-content";
import { getFacultyPages } from "../src/lib/integrations/faculty-pages";
import { parseCommittees } from "../src/features/faculty/committees";

test("committee presentation preserves every imported name, role and order", () => {
  const page = getFacultyPages().pages.find(
    (page) => page.path === "/about/board",
  )!;
  const groups = parseCommittees(page.html)!;
  assert.deepEqual(
    groups.map((group) => group.members.length),
    [17, 22],
  );
  assert.equal(groups[0].members[0].name, "ผู้ช่วยศาสตราจารย์ ดร.กฤษ สุจริตตั้งธรรม");
  assert.equal(groups[0].members[0].position, "ประธานกรรมการ");
  assert.equal(groups[1].members.at(-2)?.position, "กรรมการและผู้ช่วยเลขานุก");
  assert.equal(groups[1].members.at(-1)?.name, "นางกัญญาวีร์ สมนึก");
});

test("unrecognized committee structure falls back to the complete original content", () => {
  assert.equal(
    parseCommittees(
      "<h2>คณะกรรมการ</h2><ol><li>ข้อมูลที่ยังแยกตำแหน่งไม่ได้</li></ol>",
    ),
    null,
  );
  assert.equal(parseCommittees("<h2>คณะกรรมการ</h2><p>ข้อความเพิ่มเติม</p>"), null);
});

test("faculty links normalize legacy slashes and encoded paths without trusting other hosts", () => {
  assert.equal(
    localFacultyPath("https://science.psru.ac.th//structure/"),
    "/about/structure",
  );
  assert.equal(
    localFacultyPath(
      "https://science.psru.ac.th/%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%AA%E0%B8%B2%E0%B8%98%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B8%B0/",
    ),
    "/public-information",
  );
  assert.equal(
    localFacultyPath("https://science.psru.ac.th/executive/"),
    "/personnel?group=executive",
  );
  for (const bad of [
    "https://evil.test/history/",
    "javascript:alert(1)",
    "https://x@science.psru.ac.th/history/",
    "https://science.psru.ac.th:444/history/",
  ])
    assert.equal(localFacultyPath(bad), null);
});

test("imported rich content removes scripts, tracking embeds, unsafe URLs and old-site page navigation", () => {
  const html = sanitizeFacultyContent(
    '<h1>Duplicate</h1><h5>Timeline</h5><script>alert(1)</script><style>body{display:none}</style><form>Hidden form</form><iframe src="https://evil.test"></iframe><p onclick="alert(1)">ข้อความ<a href="javascript:alert(1)">unsafe</a><a href="https://science.psru.ac.th//structure/">โครงสร้าง</a><a href="https://science.psru.ac.th/unknown/">unmapped</a><img src="https://evil.test/a.png" onerror="alert(1)"></p>',
  );
  assert.match(html, /<h2>Timeline<\/h2>/);
  assert.match(html, /href="\/about\/structure"/);
  assert.doesNotMatch(
    html,
    /script|style|iframe|onclick|onerror|javascript:|evil.test|https:\/\/science|Duplicate|Hidden form/,
  );
});

test("all migrated menu pages and download files are real local snapshot content", async () => {
  const result = getFacultyPages();
  assert.equal(result.state, "cached");
  assert.equal(result.pages.length, 13);
  assert.equal(new Set(result.pages.map((page) => page.path)).size, 13);
  const documents = result.pages.flatMap((page) => page.documents);
  assert.equal(documents.length, 45);
  for (const doc of documents) {
    assert.ok(doc.url);
    await access(`public${doc.url}`);
  }
  for (const page of result.pages) {
    assert.doesNotMatch(page.html, /href="https?:\/\/science\.psru\.ac\.th/);
    assert.doesNotMatch(page.html, /<script|<iframe|onerror=|style=/);
    for (const match of page.html.matchAll(/src="(\/images\/faculty\/[^"]+)"/g))
      await access(`public${match[1]}`);
  }
});
