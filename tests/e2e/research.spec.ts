import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 375, 768, 1024, 1440])
  test(`research search responds at ${width}px with public metadata only`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/research");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "วิจัยและนวัตกรรม",
    );
    await expect(page.locator(".publication-card").first()).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("navigation", { name: "แบ่งหน้าผลงานวิจัย" })
      .scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
    for (const href of await page
      .locator(".publication-card h3 a")
      .evaluateAll((es) => es.map((e) => (e as HTMLAnchorElement).href)))
      expect(new URL(href).hostname).toBe(
        "sci-tech-research-portal.vercel.app",
      );
  });
test("research pagination uses source links and changes actual record IDs", async ({
  page,
}) => {
  await page.goto("/research");
  const first = await page
    .locator(".publication-card[data-research-id]")
    .first()
    .getAttribute("data-research-id");
  await page.getByRole("link", { name: "หน้าผลงานถัดไป", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(
    page.locator(".research-pagination [aria-current=page]"),
  ).toHaveText("2");
  await expect(page.locator(".publication-card").first()).not.toHaveAttribute(
    "data-research-id",
    first!,
  );
  await page.reload();
  await expect(
    page.locator(".research-pagination [aria-current=page]"),
  ).toHaveText("2");
});
test("Thai title search and filters round-trip through URL and reset page", async ({
  page,
}) => {
  await page.goto("/research?page=2");
  await page
    .getByRole("searchbox", { name: "ชื่อผลงาน หรือวารสาร", exact: true })
    .fill("แดชบอร์ด");
  await page
    .getByRole("combobox", { name: "ปีเผยแพร่ (ค.ศ.)", exact: true })
    .selectOption("2026");
  await page
    .getByRole("combobox", { name: "ฐานข้อมูล/ประเภท", exact: true })
    .selectOption("NATIONAL_PROCEEDING");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  // Wait for source-backed records, not the aria-hidden streaming skeleton.
  await expect(
    page.locator(".publication-card[data-research-id]").first(),
  ).toBeVisible({ timeout: 15000 });
  const url = new URL(page.url());
  expect(url.searchParams.get("q")).toBe("แดชบอร์ด");
  expect(url.searchParams.get("year")).toBe("2026");
  expect(url.searchParams.get("index")).toBe("NATIONAL_PROCEEDING");
  expect(url.searchParams.has("page")).toBe(false);
  await expect(page.locator(".publication-card h3").first()).toContainText(
    "แดชบอร์ด",
  );
  await page.reload();
  await expect(
    page.getByRole("searchbox", { name: "ชื่อผลงาน หรือวารสาร", exact: true }),
  ).toHaveValue("แดชบอร์ด");
});
test("year/index filters use actual metadata and clear restores all results", async ({
  page,
}) => {
  await page.goto("/research?year=2026&index=TCI1");
  await expect(page.locator(".publication-card").first()).toBeVisible();
  await expect(page.locator(".publication-index").first()).toHaveText(
    "TCI กลุ่ม 1",
  );
  await expect(page.locator(".publication-card-top p").first()).toHaveText(
    "ปีเผยแพร่: 2026",
  );
  await page
    .getByRole("link", { name: "ล้างเงื่อนไขการค้นหา", exact: true })
    .click();
  await expect(page).toHaveURL(/\/research$/);
});
test("empty search is recoverable and research news is labelled independently", async ({
  page,
}) => {
  await page.goto("/research?q=sci-no-public-work-847392116");
  await expect(
    page.getByRole("heading", { name: "ไม่พบผลงานที่ตรงกับเงื่อนไข", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".publication-card")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "ข่าววิจัยจากคณะ", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "ล้างเงื่อนไข", exact: true }).click();
  await expect(page.locator(".publication-card").first()).toBeVisible();
});
test("research accessibility, preview metadata and local entry points pass", async ({
  page,
}) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/research");
    await expect(page.locator(".publication-card").first()).toBeVisible();
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
  await page.goto("/");
  await page.getByRole("link", { name: "สืบค้นผลงานวิจัย", exact: true }).click();
  await expect(page).toHaveURL(/\/research$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "วิจัยและนวัตกรรม",
  );
});
