import { test, expect } from "./fixtures";

test("preview SEO is consistent across routes, headers, robots and sitemap", async ({
  page,
  request,
}) => {
  for (const path of [
    "/",
    "/news",
    "/programs",
    "/personnel",
    "/programs/chemistry",
    "/research",
    "/services",
    "/accessibility",
  ]) {
    const response = await page.goto(path);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    // Streaming can briefly retain both the loading and resolved route headings.
    await expect(page.locator("main[aria-busy=true]")).toHaveCount(0);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    expect(await page.locator("body").innerText()).not.toContain(
      "Application error:",
    );
  }
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
  expect(await robots.text()).not.toContain("Sitemap:");
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).not.toContain("<loc>");
});

test("response protections remain present on archives and public services", async ({
  request,
}) => {
  for (const path of ["/news", "/research", "/services", "/personnel"]) {
    const response = await request.get(path);
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["content-security-policy"]).toContain("connect-src 'self'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["permissions-policy"]).toContain("camera=()");
  }
});
