import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`services directory and real public empty state at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/services");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "บริการดิจิทัล",
    );
    await expect(page.locator(".service-row")).toHaveCount(9);
    await expect(
      page.getByRole("heading", { name: "ยังไม่มีเอกสารสาธารณะ", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    for (const href of await page
      .locator('[aria-labelledby="directory-title"] .service-row, .services-portal .button')
      .evaluateAll((elements) =>
        elements.map((element) => (element as HTMLAnchorElement).href),
      ))
      expect(href).toBe("https://sciplatform.psru.ac.th/");
    await expect(page.locator("main")).not.toContainText("รายงานความสะอาด");
    await expect(page.locator("main input[type=password]")).toHaveCount(0);
    await expect(page.locator(".services-documents time")).toHaveAttribute(
      "datetime",
      /\d{4}-\d{2}-\d{2}T/,
    );
    await page.locator(".services-documents").scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("services is keyboard accessible and preview metadata remains noindex", async ({
  page,
}) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/services");
    await expect(page.locator(".services-document-state")).toBeVisible();
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page).toHaveTitle(/บริการดิจิทัล.*SCI SMART/);
    await page.locator(".services-portal .button").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator(".service-row").first()).toBeFocused();
  }
});

test("home CTA and mobile navigation lead to services with active navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.getByRole("link", { name: "สำรวจบริการดิจิทัล", exact: true }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.locator('.desktop-nav a[href="/services"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.goto("/");
  await page.getByRole("button", { name: "เปิดเมนูหลัก" }).click();
  const dialog = page.getByRole("dialog", { name: "สำรวจ SCI PSRU" });
  await dialog.getByRole("link", { name: "บริการดิจิทัล", exact: true }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(dialog).not.toBeVisible();
});
