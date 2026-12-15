import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

for (const [width, columns] of [
  [320, 1],
  [375, 1],
  [768, 2],
  [1024, 3],
  [1440, 4],
]) {
  test(`Facebook native cards use ${columns} columns at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    const section = page.locator("#facebook");
    await expect(section.locator(".facebook-post-card")).toHaveCount(5);
    await expect(section.locator("iframe")).toHaveCount(0);
    await section.scrollIntoViewIfNeeded();
    const tracks = await section
      .locator(".facebook-cards-grid")
      .evaluate(
        (element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").length,
      );
    expect(tracks).toBe(columns);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      section.locator(".facebook-post-open").first(),
    ).toHaveAttribute("href", "https://www.facebook.com/science.psru.ac.th/");
    await expect(section.locator(".facebook-post-body time")).toHaveCount(0);
  });
}

test("supplied student photo and admission CTA work without Facebook requests", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (/^https:\/\/[^/]*(facebook\.com|fbcdn\.net)\//.test(request.url()))
      external.push(request.url());
  });
  await page.goto("/");
  const promo = page.locator(".student-admission");
  await promo.scrollIntoViewIfNeeded();
  await expect(
    promo.getByRole("img", { name: "นักศึกษาหญิงและชายสวมแว่นตานิรภัย" }),
  ).toBeVisible();
  expect(
    await promo
      .locator("img")
      .evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
  ).toBe(true);
  await expect(promo.locator("img")).toHaveAttribute(
    "src",
    /faculties-showcase/,
  );
  await expect(
    promo.getByRole("link", { name: "สมัครเรียนกับเรา" }),
  ).toHaveAttribute("href", "https://reg.psru.ac.th/");
  expect(external).toEqual([]);
});

test("Facebook cards and student photo remain readable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".facebook-post-card")).toHaveCount(5);
    await page.locator(".student-admission").scrollIntoViewIfNeeded();
    await expect(page.locator(".student-admission img")).toBeVisible();
  } finally {
    await context.close();
  }
});

test("Facebook cards remain accessible and CSP allows only the selected YouTube embed", async ({
  page,
  request,
}) => {
  const response = await request.get("/");
  expect(response.headers()["content-security-policy"]).toContain(
    "frame-src 'self' https://www.youtube-nocookie.com/embed/x_nQ08CUACU;",
  );
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await page.locator("#facebook").scrollIntoViewIfNeeded();
    const result = await new AxeBuilder({ page })
      .include("#facebook")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});
