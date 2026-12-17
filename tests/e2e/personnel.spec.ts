import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`personnel directory and header fit ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/personnel");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "บุคลากรของคณะ",
    );
    await expect(page.locator(".personnel-card")).toHaveCount(9);
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".personnel-photo img").first()).toBeVisible();
    expect(
      await page
        .locator(".personnel-photo img")
        .first()
        .evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
    ).toBe(true);
    for (const selector of [".personnel-sources", ".footer"]) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
}

test("four categories show extracted records and search, clear and empty states work", async ({
  page,
}) => {
  await page.goto("/personnel?group=all");
  await expect(page.locator(".personnel-card")).toHaveCount(147);
  const nav = page.getByRole("navigation", { name: "หมวดบุคลากร", exact: true });
  await nav.getByRole("link", { name: "บุคลากรสายวิชาการ", exact: true }).click();
  await expect(page.locator(".personnel-card")).toHaveCount(97);
  await page.getByRole("searchbox").fill("เคมี");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  expect(await page.locator(".personnel-card").count()).toBeGreaterThan(0);
  for (const card of await page.locator(".personnel-card").all())
    await expect(card).toContainText("เคมี");
  await page.getByRole("searchbox").fill("บุคลากรที่ไม่มีในชุดข้อมูล-98231");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "ไม่พบบุคลากรที่ตรงกับเงื่อนไข" }),
  ).toBeVisible();
  await expect(page.locator(".personnel-card")).toHaveCount(0);
  await page.getByRole("link", { name: "ล้างคำค้น", exact: true }).click();
  await expect(page.locator(".personnel-card")).toHaveCount(97);
  await nav.getByRole("link", { name: "ประธานหลักสูตร", exact: true }).click();
  await expect(page.locator(".personnel-card")).toHaveCount(17);
  await nav.getByRole("link", { name: "บุคลากรสายสนับสนุน", exact: true }).click();
  await expect(page.locator(".personnel-card")).toHaveCount(24);
});

test("desktop and keyboard mobile navigation reach personnel and keep service links distinct", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "เมนูหลัก", exact: true })
    .getByRole("link", { name: "บุคลากร", exact: true })
    .click();
  await expect(page).toHaveURL(/\/personnel$/);
  await expect(page.locator('.desktop-nav [aria-current="page"]')).toHaveText(
    "บุคลากร",
  );
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "บริการบุคลากร STAFF SERVICES" }),
  ).toHaveAttribute("href", "/services");
  await page.getByRole("button", { name: "เปิดเมนูหลัก" }).click();
  const link = page
    .getByRole("dialog")
    .getByRole("link", { name: "บุคลากร", exact: true });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/personnel$/);
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("personnel accessibility, source attribution and preview metadata", async ({
  page,
}) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/personnel");
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
  await expect(page.locator(".personnel-freshness")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("ดึงข้อมูลเมื่อ");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await page.goto("/personnel/?group=all");
  await expect(
    page.locator('.personnel-section-heading a[href^="https://science.psru.ac.th/"]'),
  ).toHaveCount(4);
});
