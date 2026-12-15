import { test, expect } from "@playwright/test";

test("switch languages and keep the selected language across pages", async ({
  page,
}) => {
  await page.goto("/");
  const picker = page.locator(".language-picker button[aria-pressed=true]");
  const choose = (lang: string) =>
    page.locator('.language-picker button[lang="' + lang + '"]').click();
  await expect(picker).toHaveAttribute("lang", "th");
  for (const [lang, title] of [
    ["en", "Shape the future"],
    ["zh-CN", "开创未来"],
    ["th", "สร้างอนาคต"],
  ]) {
    await choose(lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("#hero-title")).toContainText(title);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await expect(picker).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
    }
  }
  await choose("en");
  await page.goto("/programs");
  await expect(picker).toHaveAttribute("lang", "en");
  await expect(page.locator("#program-search")).toHaveAttribute(
    "placeholder",
    "Program name or year",
  );
  await page.locator("#program-search").fill("2565");
  await choose("zh-CN");
  await expect(page.locator("#program-search")).toHaveValue("2565");
  await page.reload();
  await expect(picker).toHaveAttribute("lang", "zh-CN");
});
