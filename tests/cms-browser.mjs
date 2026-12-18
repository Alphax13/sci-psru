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
  process.env.STANDALONE_DIR
    ? [join(process.env.STANDALONE_DIR, "app.js")]
    : [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        port,
      ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PORT: port,
      CMS_DATABASE: join(folder, "test.sqlite"),
      WORDPRESS_NEWS_ENABLED: "false",
      CMS_ADMIN_HASH: salt + ":" + hash,
      SMART_TQF_ENABLED: "false",
      RESEARCH_ENABLED: "false",
      FACEBOOK_AUTO_SYNC: "false",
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
  const runtimeErrors = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.setDefaultTimeout(7000);
  page.setDefaultNavigationTimeout(30000);
  // Test the CMS independently of the external video player's availability.
  await page.route("https://www.youtube-nocookie.com/embed/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html lang="en"><title>Video test fixture</title><body>Video network fixture</body></html>',
    }),
  );
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  // Next streaming briefly keeps hidden/loading and resolved landmarks together.
  const main = page.locator("main:visible:not([aria-busy='true'])");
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
  await expect(page).toHaveTitle(/SCI PSRU/);
  await expect(main.locator("input[name=password]")).toBeVisible();
  if (process.env.CAPTURE_ADMIN)
    await page.screenshot({
      path: join(process.env.CAPTURE_ADMIN_DIR || "docs", "admin-login.png"),
    });
  await page.fill("[name=password]", password);
  await click("เข้าสู่ระบบ");
  await main.getByText("ไฟล์ดาวน์โหลด", { exact: true }).click();
  await expect(page.locator(".dl-row")).toHaveCount(45);
  if (process.env.CAPTURE_DOWNLOADS) {
    for (const width of [320,375,768,1024,1440]) {
      await page.setViewportSize({width,height:950});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      if (width===1440) await page.screenshot({path:"docs/downloads-admin.png"});
    }
  }
  await click("เพิ่มไฟล์");
  await page.fill(".dl-form [name=title]", "เอกสารทดสอบ");
  await page.fill(".dl-form [name=category]", "หมวดทดสอบ");
  await page.setInputFiles(".dl-form [name=file]", {
    name:"test.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-test"),
  });
  await page.check(".dl-form [name=published]");
  const savedFile = page.waitForResponse(r=>r.url().includes("/admin/downloads"));
  await click("บันทึก");
  const saveResponse=await savedFile;
  expect(saveResponse.status()).toBe(200);
  await expect(page.locator(".dl-row")).toHaveCount(46);
  await page.goto("/downloads");
  await page.locator(".dl-tabs a").filter({hasText:"หมวดทดสอบ"}).click();
  await expect(page.locator(".document-item")).toHaveCount(1);
  const fileUrl=await page.locator(".document-item a").getAttribute("href");
  expect(await (await page.request.get(fileUrl)).text()).toBe("%PDF-test");
  await page.goto("/admin?section=downloads");
  await click("แก้ไข เอกสารทดสอบ");
  page.once("dialog",dialog=>dialog.accept());
  await click("ลบไฟล์");
  await expect(page.locator(".dl-row")).toHaveCount(45);
  await check(fileUrl,404);
  if (process.env.CAPTURE_DOWNLOADS) {
    await page.goto("/downloads");
    await page.evaluate(()=>document.fonts.ready);
    for (const width of [375,1440]) {
      await page.setViewportSize({width,height:1050});
      await page.screenshot({path:"docs/downloads-"+width+".png"});
    }
  }
  await page.goto("/admin");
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
  await expect(page.locator(".services-page")).toContainText("ทดสอบบริการ");
  await expect(main).toHaveCount(1);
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
  await expect(main).toHaveCount(1);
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
        await page.screenshot({
          path: join(
            process.env.CAPTURE_ADMIN_DIR || "docs",
            "admin-mobile.png",
          ),
        });
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  if (process.env.CAPTURE_ADMIN)
    await main.screenshot({
      path: join(process.env.CAPTURE_ADMIN_DIR || "docs", "admin-test.png"),
    });
  await click("ออกจากระบบ");
  await expect(main.locator("input[name=password]")).toBeVisible();
  expect(runtimeErrors).toEqual([]);
  await expect(page.locator("nextjs-portal")).toHaveCount(0);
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
