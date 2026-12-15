import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 375, 768, 1024, 1440]) {
  test(`news archive renders actual news at ${width}px without overflow`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/news");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "ข่าวสารและกิจกรรม",
    );
    await expect(page.locator(".archive-card").first()).toBeVisible();
    await expect(
      page.getByRole("searchbox", { name: "ค้นหาข่าว", exact: true }),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("navigation", { name: "แบ่งหน้าข่าว" })
      .scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
    const links = await page
      .locator(".archive-card h2 a")
      .evaluateAll((nodes) => nodes.map((a) => (a as HTMLAnchorElement).href));
    expect(links.length).toBeGreaterThan(0);
    for (const url of links)
      expect(new URL(url).hostname).toBe("science.psru.ac.th");
  });
}
test("server pagination changes actual post IDs and marks current page", async ({
  page,
}) => {
  await page.goto("/news");
  const first = await page
    .locator(".archive-card")
    .first()
    .getAttribute("data-news-id");
  await page.getByRole("link", { name: "หน้าถัดไป", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(
    page.locator(".archive-pagination [aria-current=page]"),
  ).toHaveText("2");
  await expect(page.locator(".archive-card").first()).not.toHaveAttribute(
    "data-news-id",
    first!,
  );
  await page.reload();
  await expect(
    page.locator(".archive-pagination [aria-current=page]"),
  ).toHaveText("2");
  await page.getByRole("link", { name: "หน้าก่อนหน้า", exact: true }).click();
  await expect(page).toHaveURL(/\/news$/);
});
test("search submits Thai query to server, preserves filters and resets page", async ({
  page,
}) => {
  await page.goto("/news?page=2");
  const input = page.getByRole("searchbox", { name: "ค้นหาข่าว", exact: true });
  await input.fill("วิทยาศาสตร์");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  await expect(page).toHaveURL(/q=/);
  expect(new URL(page.url()).searchParams.get("q")).toBe("วิทยาศาสตร์");
  expect(new URL(page.url()).searchParams.has("page")).toBe(false);
  await expect(page.locator(".archive-card").first()).toBeVisible();
  await page
    .getByRole("navigation", { name: "หมวดหมู่ข่าว" })
    .getByRole("link", { name: "ข่าวประชาสัมพันธ์", exact: true })
    .click();
  await expect(page).toHaveURL(/category=8/);
  expect(new URL(page.url()).searchParams.get("q")).toBe("วิทยาศาสตร์");
  await expect(
    page.locator(".archive-categories [aria-current=true]"),
  ).toHaveText("ข่าวประชาสัมพันธ์");
});
test("category filter uses actual taxonomy, clear restores all news", async ({
  page,
}) => {
  await page.goto("/news");
  await page
    .getByRole("navigation", { name: "หมวดหมู่ข่าว" })
    .getByRole("link", { name: "ข่าวจัดซื้อจัดจ้าง", exact: true })
    .click();
  await expect(page).toHaveURL(/category=10/);
  await expect(page.locator(".archive-card").first()).toBeVisible();
  await expect(page.locator(".archive-card-meta > span").first()).toHaveText(
    "ข่าวจัดซื้อจัดจ้าง",
  );
  await page.getByRole("link", { name: "ล้างเงื่อนไข", exact: true }).click();
  await expect(page).toHaveURL(/\/news$/);
});
test("empty search and out-of-range page have distinct recoverable states", async ({
  page,
}) => {
  await page.goto("/news?q=sci-qa-no-results-847392116");
  await expect(
    page.getByRole("heading", { name: "ไม่พบข่าวที่ตรงกับเงื่อนไข" }),
  ).toBeVisible();
  await expect(page.locator(".archive-card")).toHaveCount(0);
  await page.goto("/news?page=9999");
  await expect(
    page.getByRole("heading", { name: "ไม่พบหน้าข่าวที่เลือก" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "กลับหน้าผลลัพธ์แรก" }).click();
  await expect(page.locator(".archive-card").first()).toBeVisible();
});
test("news accessibility and preview metadata pass on desktop and mobile", async ({
  page,
}) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/news");
    await expect(page.locator(".archive-card").first()).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  }
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
});
test("homepage view-all and header open the local archive, removed service stays absent", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#news")
    .getByRole("link", { name: "ข่าวทั้งหมด", exact: true })
    .click();
  await expect(page).toHaveURL(/\/news$/);
  await expect(
    page
      .getByRole("navigation", { name: "เมนูหลัก", exact: true })
      .getByRole("link", { name: "ข่าวสาร", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page.goto("/");
  await expect(page.locator(".smart-card")).toHaveCount(5);
  await expect(
    page.getByRole("heading", { name: "Cleanliness Report", exact: true }),
  ).toHaveCount(0);
});
