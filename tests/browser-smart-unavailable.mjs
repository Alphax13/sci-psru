import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 375, height: 1000 },
  });
  // Development cold compilation on Windows can exceed Playwright's 30s default.
  await page.goto(
    process.env.SMART_OUTAGE_URL || "http://127.0.0.1:3004/services",
    { timeout: 120000 },
  );
  await page
    .getByRole("heading", { name: "ไม่สามารถโหลดเอกสารสาธารณะได้", exact: true })
    .waitFor();
  assert.equal(await page.locator(".service-row").count(), 9);
  assert.equal(await page.locator(".services-documents time").count(), 0);
  assert.equal(
    await page.locator(".services-documents").getAttribute("data-state"),
    "unavailable",
  );
  assert.equal(
    await page
      .getByRole("link", { name: "ไปที่พอร์ทัล SCI SMART", exact: true })
      .getAttribute("href"),
    "https://sciplatform.psru.ac.th/",
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: "docs/screenshots/services-unavailable.png",
    fullPage: true,
    style: "nextjs-portal { display: none !important; }",
  });
  console.log(
    "PASS: TQF unavailable is honest; five-service directory and portal fallback remain available.",
  );
} finally {
  await browser.close();
}
