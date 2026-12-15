import { chromium, expect } from "@playwright/test";
import { randomBytes, scryptSync } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
const folder = mkdtempSync(join(tmpdir(), "sci-test-"));
const password = randomBytes(24).toString("hex"),
  salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64, {
  N: 65536,
  p: 2,
  r: 8,
  maxmem: 128 * 1024 * 1024,
}).toString("hex");
const port = String(34000 + Math.floor(Math.random() * 10000));
const baseURL = "http://localhost:" + port;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      CMS_DATABASE: join(folder, "test.sqlite"),
      CMS_ADMIN_HASH: salt + ":" + hash,
      SMART_TQF_ENABLED: "false",
      RESEARCH_ENABLED: "false",
    },
  },
);
let browser;
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw Error("server failed");
    if (
      await fetch(baseURL + "/admin").then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await sleep(300);
  }
  browser = await chromium.launch({
    channel: process.env.TEST_BROWSER || undefined,
  });
  const page = await browser.newPage({ baseURL });
  page.setDefaultTimeout(7000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const main = page.locator("main");
  const check = async (path, status) =>
    expect((await page.request.get(path)).status()).toBe(status);
  const hidden = async () => {
    await page.goto("/news/1");
    await expect(main).toContainText("ไม่พบหน้าที่ต้องการ");
    await expect(main).not.toContainText("ทดสอบ SQL");
    await check("/news/1/image", 404);
    await page.goto("/admin");
  };
  await page.goto("/admin");
  await expect(main.locator("input[name=password]")).toBeVisible();
  if (process.env.CAPTURE_ADMIN)
    await page.screenshot({ path: "docs/admin-login.png" });
  await page.fill("[name=password]", password);
  await click("เข้าสู่ระบบ");
  await main.getByText("เขียนข่าว", { exact: true }).click();
  await page.fill("[name=title]", "ทดสอบ SQL");
  await page.check('input[name=extra][value="7"]');
  await page.fill("[name=body]", "เนื้อหาทดสอบ <script>bad()</script>");
  await page.setInputFiles("[name=photo]", {
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await page.fill("[name=alt]", "ทดสอบ");
  await click("บันทึกข่าว");
  await expect(main.getByRole("alert")).toContainText("บันทึกไม่สำเร็จ");
  await expect(main.locator("[name=title]")).toHaveValue("ทดสอบ SQL");
  await expect(main.locator("[name=body]")).toHaveValue(
    "เนื้อหาทดสอบ <script>bad()</script>",
  );
  await page.setInputFiles("[name=photo]", "public/images/faculty-logo.png");
  await page.fill("[name=alt]", "ทดสอบ");
  await click("บันทึกข่าว");
  await expect(main).toContainText("ฉบับร่าง");
  await hidden();
  await main.getByText("แก้ไข", { exact: true }).click();
  await page.selectOption("[name=state]", "published");
  await expect(page.locator('input[name=extra][value="7"]')).toBeChecked();
  await click("บันทึกข่าว");
  await expect(main).toContainText("เปิดข่าว");
  await check("/news/1/image", 200);
  await page.goto("/news?q=SQL");
  await expect(main).toContainText("ทดสอบ SQL");
  await page.goto("/news?category=7");
  await expect(main.locator(".archive-card")).toHaveCount(1);
  await expect(main.locator(".archive-card")).toContainText("ทดสอบ SQL");
  await page.goto("/news/1");
  await expect(main).toContainText("<script>bad()</script>");
  await page.goto("/");
  await expect(main).toContainText("ทดสอบ SQL");
  await page.goto("/admin?edit=1");
  await page.selectOption("[name=state]", "archived");
  await click("บันทึกข่าว");
  await expect(main).toContainText("เก็บเข้าคลัง");
  await hidden();
  await page.goto("/admin?section=services&edit=asset");
  await page.fill("input[name=description]", "ทดสอบบริการ");
  await click("บันทึกการแก้ไข");
  await expect(main).toContainText("บันทึกเรียบร้อย");
  await page.goto("/services");
  await expect(main).toContainText("ทดสอบบริการ");
  const person = "/admin?section=people&edit=executive-7";
  await page.goto(person);
  const portrait = page.locator("input[name=portrait]");
  await portrait.setInputFiles({
    name: "invalid.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await expect(main.getByRole("alert")).toBeVisible();
  await click("ยกเลิกการเลือกรูป");
  await portrait.setInputFiles("public/images/faculty-logo.png");
  await expect(main.getByAltText("ตัวอย่างรูปใหม่")).toBeVisible();
  await click("ยกเลิกการเลือกรูป");
  await expect(main.getByAltText("รูปบุคลากรปัจจุบัน")).toBeVisible();
  await portrait.setInputFiles("public/images/faculty-logo.png");
  await expect(main.getByAltText("ตัวอย่างรูปใหม่")).toBeVisible();
  await click("บันทึกการแก้ไข");
  await expect(main).toContainText("บันทึกเรียบร้อย");
  await page.goto("/personnel");
  const photo = main.locator('[data-personnel-id="executive-7"] img');
  await expect(photo).toHaveAttribute(
    "src",
    /^\/personnel\/photo\/executive-7\/\d+$/,
  );
  const url = await photo.getAttribute("src");
  expect((await page.request.get(url)).headers()["content-type"]).toBe(
    "image/webp",
  );
  await page.goto(person);
  await page.fill("input[name=name]", "ทดสอบแก้ไขบุคลากร");
  await click("บันทึกการแก้ไข");
  await expect(main).toContainText("บันทึกเรียบร้อย");
  await page.goto(person);
  await expect(main.getByAltText("รูปบุคลากรปัจจุบัน")).toHaveAttribute("src", url);
  await page.check("input[name=removePortrait]");
  await click("บันทึกการแก้ไข");
  await expect(main).toContainText("บันทึกเรียบร้อย");
  await check(url, 404);
  await page.goto("/admin?q=" + encodeURIComponent("ข่าววิจัย"));
  await expect(main.locator("tbody tr")).toHaveCount(1);
  await page.goto("/admin?q=" + encodeURIComponent("เนื้อหาทดสอบ"));
  await expect(main.locator("tbody tr")).toHaveCount(1);
  await page.goto("/admin");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    if (width === 375) {
      await click("เมนูจัดการ");
      await expect(page.locator("#cms-navigation")).toBeVisible();
      await click("เมนูจัดการ");
      await expect(page.locator("#cms-navigation")).toBeHidden();
      if (process.env.CAPTURE_ADMIN)
        await page.screenshot({ path: "docs/admin-mobile.png" });
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  if (process.env.CAPTURE_ADMIN)
    await main.screenshot({ path: "docs/admin-test.png" });
  await click("ออกจากระบบ");
  await expect(main.locator("input[name=password]")).toBeVisible();
  console.log("CMS browser checks passed");
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const closed = once(server, "exit");
    server.kill();
    await closed;
  }
  rmSync(folder, { recursive: true, force: true, maxRetries: 4 });
}
