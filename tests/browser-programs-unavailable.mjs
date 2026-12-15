import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 950 } });
  const base = process.env.PROGRAMS_TEST_URL || 'http://127.0.0.1:3002';
  for (const route of ['/programs', '/programs/chemistry']) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'ขณะนี้ไม่สามารถแสดงข้อมูลหลักสูตรได้', exact: true }).waitFor();
    assert.equal(await page.locator('.catalog-card').count(), 0);
    assert.ok(await page.getByRole('link', { name: 'ฐานข้อมูลหลักสูตรคณะ', exact: true }).isVisible());
  }
  await page.screenshot({ path: `${process.env.TEMP || 'C:/Windows/Temp'}/sci-programs-unavailable.png` });
  console.log('PASS: unavailable catalogue/detail show source fallback without fabricated records.');
} finally { await browser.close(); }
