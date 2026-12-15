import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 375, 768, 1024, 1440]) {
  test(`program catalogue and detail respond at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/programs");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "ค้นพบเส้นทางที่เป็นคุณ",
    );
    await expect(page.locator(".catalog-card")).toHaveCount(12);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("/programs/chemistry");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "วท.บ.เคมี",
    );
    await expect(
      page.getByRole("link", { name: "เปิดไฟล์ PDF ต้นฉบับ", exact: true }),
    ).toBeVisible();
    await page.locator(".program-facts").scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}
test("catalogue filters and searches preserve URL state, reload and clear correctly", async ({
  page,
}) => {
  await page.goto("/programs");
  await page
    .getByRole("navigation", { name: "กรองระดับการศึกษา" })
    .getByRole("link", { name: "ปริญญาโท", exact: true })
    .click();
  await expect(page).toHaveURL(/level=master/);
  await expect(page.locator(".catalog-card")).toHaveCount(1);
  await page
    .getByRole("searchbox", { name: "ค้นหาหลักสูตร", exact: true })
    .fill("คหกรรมศาสตร์");
  await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
  expect(new URL(page.url()).searchParams.get("level")).toBe("master");
  await page.reload();
  await expect(page.locator(".catalog-card")).toHaveCount(1);
  await expect(
    page.getByRole("searchbox", { name: "ค้นหาหลักสูตร", exact: true }),
  ).toHaveValue("คหกรรมศาสตร์");
  await page.getByRole("link", { name: "ล้างเงื่อนไข", exact: true }).click();
  await expect(page.locator(".catalog-card")).toHaveCount(12);
});
test("empty and curriculum-year search are honest and recoverable", async ({
  page,
}) => {
  await page.goto("/programs?q=sci-no-program-847392");
  await expect(
    page.getByRole("heading", { name: "ไม่พบหลักสูตรที่ตรงกับคำค้น" }),
  ).toBeVisible();
  await expect(page.locator(".catalog-card")).toHaveCount(0);
  await page.getByRole("link", { name: "ดูหลักสูตรทั้งหมด", exact: true }).click();
  await expect(page.locator(".catalog-card")).toHaveCount(12);
  await page.goto("/programs?q=2570");
  await expect(page.locator(".catalog-card")).toHaveCount(1);
  await expect(page.locator(".catalog-card")).toHaveAttribute(
    "data-program-slug",
    "physics-medical-equipment",
  );
});
test("detail links are local and source/career/PDF references match verified evidence", async ({
  page,
}) => {
  await page.goto("/programs");
  await page
    .locator("[data-program-slug=chemistry]")
    .getByRole("link", { name: "ดูรายละเอียด", exact: true })
    .click();
  await expect(page).toHaveURL(/\/programs\/chemistry$/);
  await expect(
    page.getByRole("heading", { name: "เกี่ยวกับหลักสูตร", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".program-careers li")).toHaveCount(3);
  await expect(
    page.getByRole("link", { name: /สรุปจากเอกสาร PDF หน้า 15/ }),
  ).toBeVisible();
  const pdf = await page
    .getByRole("link", { name: "เปิดไฟล์ PDF ต้นฉบับ", exact: true })
    .getAttribute("href");
  expect(new URL(pdf!).hostname).toBe("drive.usercontent.google.com");
  await expect(
    page.getByRole("link", { name: "ตรวจสอบการรับสมัคร", exact: true }),
  ).toHaveAttribute("href", "https://reg.psru.ac.th/");
  await expect(page.locator(".program-facts")).toContainText(
    "รอยืนยันจากประกาศล่าสุด",
  );
});
test("conflicting public health document and absent graduate sources never claim verified content", async ({
  page,
}) => {
  await page.goto("/programs/public-health");
  await expect(page.locator(".review-required")).toContainText(
    "หน้าปกระบุชื่อคหกรรมศาสตร์",
  );
  await expect(
    page.getByRole("link", { name: "เปิดไฟล์ PDF ต้นฉบับ", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".program-careers li")).toHaveCount(0);
  await page.goto("/programs/home-economics-master");
  await expect(
    page.getByText("ยังไม่มีลิงก์เอกสารหลักสูตรที่ตรวจสอบได้ในชุดข้อมูลนี้"),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "เปิดไฟล์ PDF ต้นฉบับ", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "ศศ.ม.คหกรรมศาสตร์",
  );
});
test("unknown slug returns 404 and navigation entry points use the catalogue", async ({
  page,
}) => {
  const response = await page.goto("/programs/no-such-verified-program");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "ไม่พบหลักสูตรที่ต้องการ",
  );
  await page.getByRole("link", { name: "กลับหน้าหลักสูตร", exact: true }).click();
  await expect(page).toHaveURL(/\/programs$/);
  await page.goto("/");
  await page.getByRole("link", { name: "สำรวจหลักสูตร", exact: true }).click();
  await expect(page).toHaveURL(/\/programs$/);
});
test("catalogue/detail accessibility and preview SEO pass", async ({
  page,
}) => {
  for (const path of [
    "/programs",
    "/programs/chemistry",
    "/programs/public-health",
  ]) {
    await page.setViewportSize({
      width: path === "/programs" ? 1440 : 375,
      height: 950,
    });
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
});
