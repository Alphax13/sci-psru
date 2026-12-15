import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

const labels = [
  "ประวัติความเป็นมา",
  "วิสัยทัศน์/พันธกิจ/ปรัชญา",
  "โครงสร้างองค์กร",
  "ตราสัญลักษณ์",
  "คณะกรรมการ",
  "ข้อมูลสาธารณะ",
];
const paths = [
  "/about/history",
  "/about/vision",
  "/about/structure",
  "/about/symbol",
  "/about/board",
  "/public-information",
];

for (const width of [320, 375, 768, 1024, 1180, 1440]) {
  test(`all six official about links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    if (width < 1180)
      await page.getByRole("button", { name: "เปิดเมนูหลัก" }).click();
    const menu = page.locator(
      width < 1180 ? ".about-menu-mobile" : ".about-menu-desktop",
    );
    await menu.locator("summary").click();
    await expect(menu.locator("a")).toHaveText(labels);
    for (let i = 0; i < paths.length; i++) {
      await expect(menu.locator("a").nth(i)).toBeVisible();
      await expect(menu.locator("a").nth(i)).toHaveAttribute("href", paths[i]);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const violations = (
      await new AxeBuilder({ page })
        .include(width < 1180 ? "dialog[open]" : "header")
        .analyze()
    ).violations;
    expect(violations).toEqual([]);
  });
}

test("desktop keyboard disclosure and outside dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  const menu = page.locator(".about-menu-desktop");
  const summary = menu.locator("summary");
  await summary.focus();
  await page.keyboard.press("ArrowDown");
  await expect(menu.locator("a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(summary).toBeFocused();
  await expect(menu).not.toHaveAttribute("open");
  await summary.click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(menu).not.toHaveAttribute("open");
});

test("mobile nested Escape and focus containment", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "เปิดเมนูหลัก" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const menu = dialog.locator(".about-menu-mobile");
  await menu.locator("summary").focus();
  await page.keyboard.press("ArrowDown");
  await expect(menu.locator("a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await expect(menu.locator("summary")).toBeFocused();
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("desktop disclosure works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 950 },
  });
  const page = await context.newPage();
  await page.goto("/");
  const menu = page.locator(".about-menu-desktop");
  await menu.locator("summary").click();
  await expect(menu.locator("a")).toHaveText(labels);
  await expect(menu.locator("a").last()).toBeVisible();
  await context.close();
});
