import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`album slideshow fits ${width}px and loads real local images`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    const album = page.locator("#album");
    await album.scrollIntoViewIfNeeded();
    await expect(album.locator(".album-thumbnails button")).toHaveCount(8);
    await expect
      .poll(() =>
        album
          .locator(".album-photo img")
          .evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
      )
      .toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

test("next, previous, thumbnails and keyboard change the selected photo and original link", async ({
  page,
}) => {
  await page.goto("/");
  const album = page.locator("#album");
  await album.scrollIntoViewIfNeeded();
  const first = await album
    .locator(".album-photo")
    .getAttribute("data-album-photo");
  await album.getByRole("button", { name: "ภาพถัดไป", exact: true }).click();
  await expect(album.locator(".album-photo")).not.toHaveAttribute(
    "data-album-photo",
    first!,
  );
  await expect(
    album.locator(".album-thumbnails [aria-current=true]"),
  ).toHaveAttribute("aria-label", "แสดงภาพที่ 2");
  await album.getByRole("button", { name: "ภาพก่อนหน้า", exact: true }).click();
  await expect(album.locator(".album-photo")).toHaveAttribute(
    "data-album-photo",
    first!,
  );
  await album.getByRole("button", { name: "แสดงภาพที่ 8", exact: true }).click();
  await expect(
    album.locator(".album-thumbnails [aria-current=true]"),
  ).toHaveAttribute("aria-label", "แสดงภาพที่ 8");
  await album.locator(".album-stage").focus();
  await page.keyboard.press("ArrowRight");
  await expect(album.locator(".album-photo")).toHaveAttribute(
    "data-album-photo",
    first!,
  );
  await expect(album.locator(".album-original")).toHaveAttribute(
    "href",
    /fbid=1635663888593263/,
  );
});

test("play advances slides and hovering the photo pauses until explicitly restarted", async ({
  page,
}) => {
  await page.goto("/");
  const album = page.locator("#album");
  await album.scrollIntoViewIfNeeded();
  await page.clock.install();
  await album.getByRole("button", { name: "เล่นสไลด์โชว์", exact: true }).click();
  await expect(
    album.getByRole("button", { name: "หยุดสไลด์โชว์", exact: true }),
  ).toBeVisible();
  await page.clock.fastForward(5600);
  await expect(
    album.locator(".album-thumbnails [aria-current=true]"),
  ).toHaveAttribute("aria-label", "แสดงภาพที่ 2");
  await album.locator(".album-stage").hover();
  await expect(
    album.getByRole("button", { name: "เล่นสไลด์โชว์", exact: true }),
  ).toBeVisible();
  await page.clock.fastForward(6000);
  await expect(
    album.locator(".album-thumbnails [aria-current=true]"),
  ).toHaveAttribute("aria-label", "แสดงภาพที่ 2");
});

test("touch swipe changes the photo without opening Facebook", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/");
  const stage = page.locator(".album-stage");
  await stage.scrollIntoViewIfNeeded();
  await stage.dispatchEvent("pointerdown", {
    pointerType: "touch",
    clientX: 300,
    clientY: 400,
  });
  await stage.dispatchEvent("pointerup", {
    pointerType: "touch",
    clientX: 100,
    clientY: 410,
  });
  await expect(
    page.locator(".album-thumbnails [aria-current=true]"),
  ).toHaveAttribute("aria-label", "แสดงภาพที่ 2");
  await page
    .locator(".album-photo")
    .first()
    .dispatchEvent("click", { bubbles: true, cancelable: true });
  await expect(page).toHaveURL(/localhost|127\.0\.0\.1/);
});

test("reduced motion keeps manual navigation and disables autoplay without console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const album = page.locator("#album");
  await album.scrollIntoViewIfNeeded();
  await expect(
    album.getByRole("button", { name: "เล่นสไลด์โชว์", exact: true }),
  ).toBeDisabled();
  await album.getByRole("button", { name: "ภาพถัดไป", exact: true }).click();
  await expect(
    album.locator(".album-thumbnails [aria-current=true]"),
  ).toHaveAttribute("aria-label", "แสดงภาพที่ 2");
  expect(errors).toEqual([]);
});

test("slideshow accessibility and original-album attribution pass on desktop and mobile", async ({
  page,
}) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await page.locator("#album").scrollIntoViewIfNeeded();
    const result = await new AxeBuilder({ page })
      .include("#album")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
  await expect(
    page.getByRole("link", { name: "ดูอัลบั้มทั้งหมด", exact: true }),
  ).toHaveAttribute(
    "href",
    "https://www.facebook.com/media/set/?set=a.1362321582594163&type=3",
  );
});
