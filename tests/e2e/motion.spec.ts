import { test, expect } from "./fixtures";

test("Motion animates button hover and scroll reveals, then settles", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  const button = page.locator(".header-admission");
  await button.hover();
  await expect
    .poll(() =>
      button.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).m42,
      ),
    )
    .toBeLessThan(-1);
  await page.mouse.move(2, 2);
  await expect
    .poll(() =>
      button.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).m42,
      ),
    )
    .toBe(0);
  const card = page.locator(".program-card").first();
  await card.evaluate((element) => {
    const nativeAnimate = element.animate.bind(element);
    element.animate = (keyframes, options) => {
      element.setAttribute("data-qa-animated", "true");
      return nativeAnimate(keyframes, options);
    };
  });
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("data-qa-animated", "true");
  await expect(card).toBeVisible();
  await expect
    .poll(() =>
      card.evaluate(
        (element) =>
          element
            .getAnimations()
            .filter((animation) => animation.playState === "running").length,
      ),
    )
    .toBe(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("reduced motion skips effects and changing preference removes an active hover transform", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const button = page.locator(".header-admission");
  await button.hover();
  await expect
    .poll(() =>
      button.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).m42,
      ),
    )
    .toBeLessThan(-1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      button.evaluate((element) => getComputedStyle(element).transform),
    )
    .toBe("none");
  await page.goto("/personnel?group=academic");
  const card = page.locator(".personnel-card").first();
  await card.scrollIntoViewIfNeeded();
  expect(
    await card.evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
  expect(
    await card.evaluate((element) => getComputedStyle(element).transform),
  ).toBe("none");
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    ),
  ).toBe(0);
});

test("content and personnel search remain usable without JavaScript", async ({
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
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".hero-photo img")).toBeVisible();
    await page.goto("/personnel?group=academic&q=เคมี");
    await expect(page.locator(".personnel-card").first()).toBeVisible();
    await page.getByRole("searchbox").fill("บุคลากรไม่พบ-28731");
    await page.getByRole("button", { name: "ค้นหา", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "ไม่พบบุคลากรที่ตรงกับเงื่อนไข" }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
