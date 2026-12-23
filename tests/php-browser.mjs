import { chromium, expect } from "@playwright/test";
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
const php =
  process.env.PHP_BINARY ||
  (process.platform === "win32" ? resolve(".tools/php/php.exe") : "php");
const folder = mkdtempSync(join(tmpdir(), "sci-php-browser-"));
const database = join(folder, "test.sqlite");
writeFileSync(database, "");
const password = randomBytes(24).toString("hex");
const hash = spawnSync(
  php,
  ["-r", "echo password_hash(stream_get_contents(STDIN), PASSWORD_BCRYPT);"],
  { input: password, encoding: "utf8" },
).stdout;
const port = String(35000 + Math.floor(Math.random() * 15000)),
  baseURL = "http://127.0.0.1:" + port;
const env = {
  ...process.env,
  APP_ENV: "local",
  CMS_DATABASE_ADMIN: "false",
  FACEBOOK_AUTO_SYNC: "false",
  WORDPRESS_NEWS_ENABLED: "false",
  APP_DEBUG: "false",
  APP_KEY: "base64:" + randomBytes(32).toString("base64"),
  APP_URL: baseURL + "/sci-api",
  DB_CONNECTION: "sqlite",
  DB_DATABASE: database,
  SESSION_DRIVER: "file",
  SESSION_SECURE_COOKIE: "false",
  CMS_PUBLIC_PREFIX: "/sci-api",
  CMS_ADMIN_PASSWORD_HASH: hash,
  CACHE_STORE: "file",
};
for (const args of [
  ["migrate", "--force"],
  ["db:seed", "--class=FacultySeeder", "--force"],
]) {
  const r = spawnSync(php, ["artisan", ...args], {
    cwd: "backend",
    env,
    stdio: "inherit",
  });
  if (r.status !== 0) throw Error("Local migration failed");
}
const server = spawn(
  php,
  [...(process.env.TEST_LOAD_GD ? ["-d", "extension=gd"] : []), "-S", "127.0.0.1:" + port, "scripts/php-preview-router.php"],
  { env, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    if (
      await fetch(baseURL + "/sci-api/api/v1/health").then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await sleep(200);
  }
  browser = await chromium.launch({
    channel: process.env.TEST_BROWSER || undefined,
  });
  const page = await browser.newPage({ baseURL });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("https://www.youtube-nocookie.com/embed/**", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html lang="en"><title>Video network fixture</title><body>Video fixture</body></html>',
    }),
  );
  await page.route("**/sci-api/api/v1/tqf", (r) =>
    r.fulfill({
      json: {
        state: "unavailable",
        items: [],
        source: "https://sciplatform.psru.ac.th/",
        checkedAt: null,
        message: "Test outage",
      },
    }),
  );
  const main = page.locator("main");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/admin/");
  await expect(page.locator("[name=password]")).toBeVisible();
  await page.locator("[name=password]").fill(password);
  await click("เข้าสู่ระบบ");
  await expect(page.locator("#cms-navigation")).toBeVisible();
  await (await import("./admin-library.mjs")).checkLibrary(page);
  await page.goto("/admin/");
  expect(
    (
      await page.request.post("/sci-api/api/v1/admin/news", {
        data: { title: "no csrf" },
      })
    ).status(),
  ).toBe(419);
  await page.getByRole("link", { name: "เขียนข่าว", exact: true }).click();
  await page.locator(".versions label input").fill("ทดสอบ PHP CMS");
  await page
    .locator(".tiptap")
    .fill("เนื้อหา <script>window.bad=true</script>");
  await click("English");
  await page.locator(".versions label input").fill("English title");
  await click("ตัวหนา");
  await expect(page.locator(".tiptap")).toBeFocused();
  await page.keyboard.type("Science story");
  await page.locator(".lang-tabs button").first().click();
  await page.locator('input[name="extra[]"][value="7"]').check();
  await page.locator("[name=photo]").setInputFiles({
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await click("บันทึกข่าว");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator(".versions label input")).toHaveValue("ทดสอบ PHP CMS");
  await page
    .locator("[name=photo]")
    .setInputFiles("public/images/faculty-logo.png");
  await page.locator("[name=alt]").fill("รูปทดสอบ");
  await click("บันทึกข่าว");
  await expect(page).toHaveURL(/saved=1/);
  await expect(main).toContainText("ฉบับร่าง");
  expect((await page.request.get("/sci-api/api/v1/news/1")).status()).toBe(404);
  expect(
    (await page.request.get("/sci-api/api/v1/news/1/image")).status(),
  ).toBe(404);
  await page.goto("/admin/?edit=1");
  await expect(page.locator(".tiptap")).toContainText("เนื้อหา");
  await page.locator("[name=state]").selectOption("published");
  await click("บันทึกข่าว");
  await expect(page).toHaveURL(/saved=1/);
  await expect(main).toContainText("เผยแพร่");
  await page.goto("/news/?category=7&q=PHP");
  await expect(page.locator(".archive-card")).toHaveCount(1);
  await expect(main).toContainText("ทดสอบ PHP CMS");
  await page.goto("/news/detail/?id=1");
  await expect(main).toContainText("เนื้อหา <script>window.bad=true</script>");
  expect(await page.evaluate(() => window.bad)).toBeUndefined();
  await page.evaluate(() => localStorage.setItem("sci-language","en"));
  await page.reload();
  await expect(main.locator("h1")).toHaveText("English title");
  await expect(main.locator(".rich-body strong")).toHaveText("Science story");
  await page.evaluate(() => localStorage.removeItem("sci-language"));
  expect(
    (await page.request.get("/sci-api/api/v1/news/1/image")).headers()[
      "content-type"
    ],
  ).toContain("image/webp");
  await page.goto("/admin/?edit=1");
  await expect(page.locator(".tiptap")).toBeVisible();
  await page.locator("[name=state]").selectOption("archived");
  await click("บันทึกข่าว");
  await expect(page).toHaveURL(/saved=1/);
  await expect(main).toContainText("เก็บเข้าคลัง");
  expect(
    (await page.request.get("/sci-api/api/v1/news/1/image")).status(),
  ).toBe(404);
  await page.goto("/admin/?section=services&edit=asset");
  await page.locator("input[name=description]").fill("ทดสอบบริการ PHP");
  await click("บันทึกการแก้ไข");
  await expect(page).toHaveURL(/saved=1/);
  await page.goto("/services/");
  await expect(main).toContainText("ทดสอบบริการ PHP");
  await page.goto("/admin/?section=programs");
  await expect(page.locator(".course-group")).toHaveCount(3);
  await page.goto("/admin/?section=programs&edit=u1");
  await page.locator("[name=credits]").fill("123");
  await page.locator("[name=overview]").fill("คำอธิบายทดสอบ");
  await click("บันทึกการแก้ไข");
  await expect(page).toHaveURL(/saved=1/);
  await page.goto("/programs/chemistry/");
  await expect(main).toContainText("123 หน่วยกิต");
  await expect(main).toContainText("คำอธิบายทดสอบ");
  await page.goto("/admin/?section=people&edit=support-1");
  await page.locator("[name=position]").fill("ตำแหน่งทดสอบ");
  await page.locator("[name=rank]").fill("ระดับทดสอบ");
  await click("บันทึกการแก้ไข");
  await expect(page).toHaveURL(/saved=1/);
  await page.goto("/personnel/?group=support");
  await expect(page.locator(".directory-unit")).toHaveCount(3);
  await expect(page.locator('[data-personnel-id="support-1"]')).toContainText("ระดับทดสอบ");
  await page.goto("/admin/?section=people&edit=executive-7");
  await page
    .locator("[name=portrait]")
    .setInputFiles("public/images/faculty-logo.png");
  await expect(page.getByAltText("ตัวอย่างรูปใหม่")).toBeVisible();
  await click("บันทึกการแก้ไข");
  await expect(page).toHaveURL(/saved=1/);
  await page.goto("/personnel/");
  await expect(
    page.locator('[data-personnel-id="executive-7"] img'),
  ).toHaveAttribute("src", /sci-api\/api\/v1\/media\/portrait-/);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/admin/");
    await expect(main).toContainText("ข่าวสาร");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 375) {
      await click("เมนูจัดการ");
      await expect(page.locator("#cms-navigation")).toBeVisible();
      await click("เมนูจัดการ");
      await expect(page.locator("#cms-navigation")).toBeHidden();
      await page.screenshot({ path: join(tmpdir(), "sci-php-admin-375.png") });
    }
  }
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "สร้างอนาคตด้วยวิทยาศาสตร์และเทคโนโลยี",
  );
  await page.screenshot({ path: join(tmpdir(), "sci-php-home-1440.png") });
  await expect(page.locator(".science-orbit")).toBeVisible();
  const animation = page.locator(".hero-animation-control");
  await animation.click();
  await expect(page.locator(".trace-light").first()).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await animation.press("Enter");
  await expect(page.locator(".trace-light").first()).toHaveCSS(
    "animation-play-state",
    "running",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(animation).toBeHidden();
  await expect(page.locator(".science-orbit canvas")).toHaveCount(0);
  await expect(page.locator(".science-orbit svg")).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".hero-scroll").click();
  await expect(page.locator("#news-title")).toBeInViewport();
  await page
    .getByRole("navigation", { name: "เมนูหลัก", exact: true })
    .getByRole("link", { name: "หลักสูตร", exact: true })
    .click();
  await expect(page).toHaveURL(/\/programs\/?$/);
  await expect(page.locator(".catalog-grid")).toBeVisible();
  await page.locator('a[href^="/programs/chemistry"]').first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("เคมี");
  await page.goto("/admin/");
  await click("ออกจากระบบ");
  await expect(page.locator("[name=password]")).toBeVisible();
  await page.goto("/news/detail/?id=1");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    "ไม่พบหน้าที่ต้องการ",
  );
  await page.route("**/sci-api/api/v1/news/999", (r) =>
    r.fulfill({ status: 503, json: { message: "Fixture outage" } }),
  );
  await page.goto("/news/detail/?id=999");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    "ไม่สามารถโหลดข่าวได้ในขณะนี้",
  );
  expect(errors).toEqual([]);
  console.log(
    "PHP static frontend/CMS/auth/CSRF/news/media/content/responsive browser flow passed",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }
  rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
}
