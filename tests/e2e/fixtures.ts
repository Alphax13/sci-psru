import { test as base, expect } from "@playwright/test";

// Keep parent-page UI/accessibility checks independent of YouTube's live network.
// Real playback is checked separately without this fixture and reported in QA.md.
export const test = base.extend({
  page: async ({ page }, run) => {
    await page.route(
      "https://www.youtube-nocookie.com/embed/x_nQ08CUACU?**",
      (route) =>
        route.fulfill({
          contentType: "text/html",
          body: '<!doctype html><html lang="en"><head><title>YouTube network test fixture</title></head><body><main><h1>Video player network fixture</h1></main></body></html>',
        }),
    );
    await run(page);
  },
});
export { expect };
