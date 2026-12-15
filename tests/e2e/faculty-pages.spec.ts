import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

const routes = [
  "/about/history",
  "/about/vision",
  "/about/structure",
  "/about/symbol",
  "/about/board",
  "/public-information",
  "/downloads",
  "/contact",
  "/publications",
  "/learning-media",
  "/gallery",
  "/gallery/4396",
  "/gallery/3111",
  "/gallery/1507",
];

test("all migrated menu destinations render actual content without legacy navigation or media requests", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).hostname === "science.psru.ac.th")
      external.push(request.url());
  });
  for (const path of routes) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("main h1")).not.toBeEmpty();
    const oldLinks = await page
      .locator("header a, footer a, #contact a, main a")
      .evaluateAll(
        (links) =>
          links.filter(
            (link) =>
              new URL((link as HTMLAnchorElement).href).hostname ===
              "science.psru.ac.th",
          ).length,
      );
    expect(oldLinks, path).toBe(0);
    await expect(page.locator("main iframe,main script")).toHaveCount(0);
  }
  expect(external).toEqual([]);
  const response = await page.goto("/about/missing-page");
  expect(response?.status()).toBe(404);
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`migrated pages wrap Thai text and tables at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 950 });
    for (const path of [
      "/about/history",
      "/about/structure",
      "/about/board",
      "/public-information",
      "/downloads",
      "/gallery",
      "/contact",
    ]) {
      await page.goto(path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      ).toBe(true);
    }
  });
}

test("download search, empty recovery and a local document work", async ({
  page,
  request,
}) => {
  await page.goto("/downloads");
  await expect(page.locator(".document-item")).toHaveCount(45);
  const first = page.locator('.document-item a[href$=".pdf"]').first();
  const href = await first.getAttribute("href");
  expect(href).toMatch(/^\/files\/faculty\/[a-f0-9]{20}\.pdf$/);
  const file = await request.get(href!);
  expect(file.status()).toBe(200);
  expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await page.getByLabel("ค้นหาเอกสาร", { exact: true }).fill("ใบสำคัญรับเงิน");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  await expect(page.locator(".document-item").first()).toContainText(
    "ใบสำคัญรับเงิน",
  );
  await expect(page).toHaveURL(/q=/);
  await page.getByLabel("ค้นหาเอกสาร", { exact: true }).fill("zzzz-not-found");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  await expect(page.locator("main [role=status]")).toContainText("ไม่พบเอกสาร");
  await page.getByRole("link", { name: "ล้างคำค้น" }).click();
  await expect(page.locator(".document-item")).toHaveCount(45);
});

test("about disclosure and gallery links navigate inside the new site", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  await page.locator(".about-menu-desktop summary").click();
  await page.locator(".about-menu-desktop a").first().click();
  await expect(page).toHaveURL(/\/about\/history$/);
  await page
    .getByRole("navigation", { name: "ข้อมูลเกี่ยวกับคณะ" })
    .getByRole("link", { name: "ข้อมูลสาธารณะ", exact: true })
    .click();
  await expect(page).toHaveURL(/\/public-information$/);
  await page
    .locator(".faculty-prose")
    .getByRole("link", { name: "โครงสร้างการบริหาร" })
    .click();
  await expect(page).toHaveURL(/\/about\/structure$/);
  await page.goto("/gallery");
  await page.locator(".faculty-gallery-grid h2 a").first().click();
  await expect(page).toHaveURL(/\/gallery\/\d+$/);
  const image = page.locator(".faculty-photo-grid img").first();
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect
    .poll(() =>
      image.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
});

test("migrated pages pass scoped accessibility checks", async ({ page }) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 950 });
    for (const path of [
      "/about/history",
      "/about/symbol",
      "/about/board",
      "/public-information",
      "/downloads",
      "/gallery",
      "/contact",
    ]) {
      await page.goto(path);
      const result = await new AxeBuilder({ page })
        .include("main")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations, path).toEqual([]);
    }
  }
});

test("committee directory keeps both groups and aligns names and positions", async ({
  page,
}) => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/about/board");
    const tables = page.locator(".committee-table");
    await expect(tables).toHaveCount(2);
    await expect(tables.nth(0).locator("tbody tr")).toHaveCount(17);
    await expect(tables.nth(1).locator("tbody tr")).toHaveCount(22);
    for (const table of await tables.all()) {
      await expect(table.locator("thead th")).toHaveText([
        "ชื่อ–นามสกุล",
        "ตำแหน่ง",
      ]);
      const header = await table.locator("thead th").nth(1).boundingBox();
      const positions = await table
        .locator("tbody td")
        .evaluateAll((cells) =>
          cells.map((cell) => cell.getBoundingClientRect().x),
        );
      expect(positions.every((x) => Math.abs(x - header!.x) < 1)).toBe(true);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("imported pages and download filtering work without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  await page.goto("/about/history");
  await expect(page.locator(".faculty-prose")).toContainText("2518");
  await page.goto("/downloads?q=ใบสำคัญรับเงิน");
  expect(await page.locator(".document-item").count()).toBeGreaterThan(0);
  await page.goto("/about/structure");
  await page.locator(".faculty-prose img").first().scrollIntoViewIfNeeded();
  await expect(page.locator(".faculty-prose img").first()).toBeVisible();
  await page.goto("/about/board");
  await expect(page.locator(".committee-table tbody tr")).toHaveCount(39);
  await context.close();
});
