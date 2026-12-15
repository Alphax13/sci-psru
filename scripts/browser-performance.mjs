import { chromium } from "@playwright/test";

// Reproducible single-run lab observation, not field Core Web Vitals/INP.
const browser = await chromium.launch({ headless: true });
try {
  const reports = [];
  for (const width of [375, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.__sciMetrics = { lcp: null, cls: 0 };
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        window.__sciMetrics.lcp = entries.at(-1)?.startTime ?? null;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          const metric = window.__sciMetrics;
          if (
            !metric.sessionStart ||
            entry.startTime - metric.sessionLast > 1000 ||
            entry.startTime - metric.sessionStart > 5000
          ) {
            metric.sessionStart = entry.startTime;
            metric.sessionValue = 0;
          }
          metric.sessionLast = entry.startTime;
          metric.sessionValue += entry.value;
          metric.cls = Math.max(metric.cls, metric.sessionValue);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const client = await context.newCDPSession(page);
    await client.send("Network.enable");
    await client.send("Network.setCacheDisabled", { cacheDisabled: true });
    await client.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 200000,
      uploadThroughput: 93750,
    });
    await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const response = await page.goto(
      process.env.PERFORMANCE_BASE_URL || "http://127.0.0.1:3000",
      { waitUntil: "load", timeout: 60000 },
    );
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500); // Observe late font/image layout changes.
    const measured = await page.evaluate(() => ({
      ...window.__sciMetrics,
      imageReady: [...document.images]
        .filter((image) => image.getBoundingClientRect().top < innerHeight)
        .every((image) => image.complete && image.naturalWidth > 0),
    }));
    reports.push({
      width,
      httpStatus: response.status(),
      lcpMs: measured.lcp === null ? null : Math.round(measured.lcp),
      cls: Number(measured.cls.toFixed(4)),
      imageReady: measured.imageReady,
    });
    await context.close();
  }
  console.log(
    JSON.stringify(
      {
        kind: "single-run-local-lab",
        chromium: browser.version(),
        network: "1.6Mbps down / 150ms latency",
        cpuSlowdown: 4,
        clientCache: "disabled; server cache may be warm",
        inp: null,
        inpReason: "No representative field interaction distribution measured",
        results: reports,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
