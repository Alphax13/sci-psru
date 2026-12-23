import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(process.env.OUTAGE_BASE_URL || 'http://127.0.0.1:3001', { waitUntil: 'networkidle' });
  await page.locator('#news .empty-state').waitFor();
  assert.match(await page.locator('#news').innerText(), /ขณะนี้ไม่สามารถโหลดข่าว/);
  assert.equal(await page.locator('.news-card').count(), 0);
  assert.match(await page.locator('#research').innerText(), /ขณะนี้ไม่สามารถโหลดข่าววิจัย/);
  assert.equal(await page.locator('.smart-card').count(), 9);
  assert.ok(await page.locator('.program-card').count() > 0);
  await page.locator('#news').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${process.env.TEMP || 'C:/Windows/Temp'}/sci-psru-outage.png` });
  await page.goto(`${process.env.OUTAGE_BASE_URL || 'http://127.0.0.1:3001'}/news`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'ขณะนี้ไม่สามารถโหลดข่าวได้' }).waitFor();
  assert.equal(await page.locator('.archive-card').count(), 0);
  assert.ok(await page.getByRole('button', { name: 'ลองโหลดอีกครั้ง' }).isVisible());
  await page.screenshot({ path: `${process.env.TEMP || 'C:/Windows/Temp'}/sci-news-outage.png` });
  console.log('PASS: rendered outage contains honest unavailable states; programs and portal links remain available.');
} finally { await browser.close(); }
