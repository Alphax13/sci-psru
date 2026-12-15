import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
const widths = [320, 375, 768, 1024, 1440];
for (const width of widths) {
  test(`homepage responds at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await expect(page).toHaveTitle(/SCI PSRU/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "สร้างอนาคตด้วยวิทยาศาสตร์และเทคโนโลยี",
    );
    await expect(page.locator(".smart-card")).toHaveCount(5);
    await expect(page.locator(".program-card").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const videoPanel = await page.locator(".faculty-video-panel").boundingBox();
    const videoFrame = await page
      .locator("#faculty-video iframe")
      .boundingBox();
    expect(videoFrame!.x + videoFrame!.width).toBeLessThanOrEqual(
      videoPanel!.x + videoPanel!.width + 1,
    );
    expect(videoFrame!.height).toBeGreaterThanOrEqual(200);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const badLinks = await page
      .locator("a")
      .evaluateAll(
        (links) =>
          links.filter(
            (a) => !a.getAttribute("href") || a.getAttribute("href") === "#",
          ).length,
      );
    expect(badLinks).toBe(0);
    for (const id of ["news", "programs", "research", "services", "contact"]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
    expect(errors).toEqual([]);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: `${process.env.TEMP || "C:/Windows/Temp"}/sci-psru-${width}.png`,
      fullPage: true,
    });
  });
}
test("mobile dialog traps focus, closes with Escape, returns focus, navigates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "เปิดเมนูหลัก" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "สำรวจ SCI PSRU" });
  await expect(menu).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ปิดเมนู", exact: true }),
  ).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(
      await menu.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(menu).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await menu.getByRole("link", { name: "หลักสูตร", exact: true }).click();
  await expect(menu).not.toBeVisible();
  await expect(page).toHaveURL(/\/programs$/);
});
test("program filters, query, empty state and show all work", async ({
  page,
}) => {
  await page.goto("/");
  const programs = page.locator("#programs");
  await programs.getByRole("button", { name: "ปริญญาโท", exact: true }).click();
  await expect(programs.locator(".program-card")).toHaveCount(1);
  await programs.getByRole("button", { name: "ทุกระดับ", exact: true }).click();
  await page.getByRole("searchbox", { name: "ค้นหาหลักสูตร" }).fill("ไม่มีหลักสูตรนี้");
  await expect(programs.getByText(/ไม่พบหลักสูตรที่ตรงกับคำค้น/)).toBeVisible();
  await page.getByRole("searchbox", { name: "ค้นหาหลักสูตร" }).fill("เคมี");
  await expect(programs.locator(".program-card")).toHaveCount(1);
  await page.getByRole("searchbox", { name: "ค้นหาหลักสูตร" }).fill("");
  await programs
    .getByRole("button", { name: "แสดงหลักสูตรในชุดข้อมูลทั้งหมด" })
    .click();
  expect(await programs.locator(".program-card").count()).toBeGreaterThan(6);
});
test("news category filtering responds to actual data when available", async ({
  page,
}) => {
  await page.goto("/");
  const news = page.locator("#news");
  await expect(news.locator("[aria-live]")).toBeVisible();
  const filters = news.getByRole("group", { name: "กรองหมวดข่าว" });
  if (await filters.count()) {
    const button = filters.getByRole("button").nth(1);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(news.locator(".news-card").first()).toBeVisible();
  } else
    await expect(
      news.getByRole("link", { name: "อ่านข่าวจากเว็บไซต์คณะ" }),
    ).toBeVisible();
});
test("WCAG automated scan desktop and mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.locator(".program-card").first()).toBeVisible();
  const desktop = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(desktop.violations).toEqual([]);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "เปิดเมนูหลัก" }).click();
  const mobile = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(mobile.violations).toEqual([]);
});
test("preview SEO, security headers and accessibility route", async ({
  page,
  request,
}) => {
  const response = await request.get("/");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect((await request.get("/robots.txt")).status()).toBe(200);
  await page.goto("/accessibility");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "การเข้าถึงเว็บไซต์",
  );
});
