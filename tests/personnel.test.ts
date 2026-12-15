import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { extractPersonnel } from "../src/lib/integrations/personnel-source";
import { getPersonnel } from "../src/lib/integrations/personnel";

test("public personnel extraction excludes navigation/scripts and preserves section, null email and safe portrait", () => {
  const html = `<nav>รายชื่อปลอม</nav><div data-elementor-type="wp-page"><h2>เจ้าหน้าที่สำนักงานคณบดี</h2><div class="jet-listing-grid__item" data-post-id="42"><img src="https://evil.example/photo.jpg"><div class="jet-listing-dynamic-field__content">อาจารย์ ทดสอบ &amp; ข้อมูล<script>notPublic()</script></div><div class="jet-listing-dynamic-field__content">ตำแหน่ง : นักวิชาการศึกษา</div><div class="jet-listing-dynamic-field__content">อีเมล :</div></div></div>`;
  const [record] = extractPersonnel(
    html,
    "support",
    "https://science.psru.ac.th/staff_support/",
  );
  assert.equal(record.name, "อาจารย์ ทดสอบ & ข้อมูล");
  assert.equal(record.section, "เจ้าหน้าที่สำนักงานคณบดี");
  assert.deepEqual(record.details, ["ตำแหน่ง : นักวิชาการศึกษา"]);
  assert.equal(record.email, null);
  assert.equal(record.sourceImage, null);
});

test("changed or duplicate source structures stop import instead of creating an empty directory", () => {
  assert.throws(() =>
    extractPersonnel("<p>maintenance</p>", "academic", "source"),
  );
  assert.throws(() =>
    extractPersonnel(
      '<div data-elementor-type="wp-page"></div>',
      "academic",
      "source",
    ),
  );
  const item =
    '<div class="jet-listing-grid__item" data-post-id="1"><div class="jet-listing-dynamic-field__content">ทดสอบ</div></div>';
  assert.throws(() =>
    extractPersonnel(
      `<div data-elementor-type="wp-page">${item}${item}</div>`,
      "academic",
      "source",
    ),
  );
});

test("imported directory is a dated local snapshot with all source groups and available local portraits", () => {
  const result = getPersonnel();
  assert.equal(result.state, "cached");
  assert.ok(result.checkedAt && Number.isFinite(Date.parse(result.checkedAt)));
  assert.deepEqual(
    result.groups.map((group) => [
      group.id,
      result.items.filter((item) => item.group === group.id).length,
    ]),
    [
      ["executive", 9],
      ["chairs", 17],
      ["academic", 97],
      ["support", 24],
    ],
  );
  for (const record of result.items) {
    assert.ok(record.image && existsSync(`public${record.image}`));
    assert.ok(record.source.startsWith("https://science.psru.ac.th/"));
    assert.ok(!/[<>]/.test(record.name));
  }
});
