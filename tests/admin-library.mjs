import { expect } from "@playwright/test";
import { join } from "node:path";
export async function checkLibrary(page) {
  for (const section of [
    "album",
    "facebook",
    "services",
    "pages",
    "people",
    "programs",
    "categories",
    "downloads",
    "audit",
    "news",
  ]) {
    await page.goto("/admin/?section=" + section);
    await expect(page.locator(".cms-grid>section")).toBeVisible();
    for (const width of [1440, 1024, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 920 });
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow > 1) console.log("overflow", section, width, overflow);
      if (process.env.ADMIN_SHOTS && [1440, 375].includes(width))
        await page.screenshot({
          path: join(process.env.ADMIN_SHOTS, section + width + ".png"),
        });
      expect(overflow, section + " " + width).toBeLessThanOrEqual(1);
    }
    console.log("screens", section);
    await page.setViewportSize({ width: 1280, height: 900 });
  }
  await page.goto("/admin/?section=services");
  await page.getByRole("link", { name: "+ เพิ่มบริการ" }).click();
  await page.locator("[name=name]").fill("QA service");
  await page.locator("input[name=description]").fill("QA link");
  await page.locator("[name=url]").fill("https://reg.psru.ac.th/");
  await page.getByRole("button", { name: "บันทึกรายการ" }).click();
  await page.getByRole("link", { name: "แก้ไข QA service" }).click();
  await page.locator("[name=name]").fill("QA rename");
  await page.getByRole("button", { name: "บันทึกการแก้ไข" }).click();
  await expect(page.getByText("QA rename", { exact: true })).toBeVisible();
  await page.goto("/services/");
  await expect(page.getByRole("link", { name: /QA rename/ })).toHaveAttribute(
    "href",
    "https://reg.psru.ac.th/",
  );
  await page.goto("/admin/?section=services");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "ลบ QA rename" }).click();
  await expect(page).toHaveURL(/removed=1/);
  await expect(page.locator(".library>li")).toHaveCount(9);
  console.log("service CRUD ok");
  for (const [section, fields] of Object.entries({
    pages: { title: "QA page", html: "<p>QA public page</p>" },
    programs: {
      name: "QA curriculum",
      year: "2569",
      url: "https://reg.psru.ac.th/",
    },
    people: { name: "QA person", unit: "QA unit", position: "QA position" },
    facebook: {
      title: "QA post",
      permalink: "https://www.facebook.com/science.psru.ac.th/posts/123",
    },
    album: { alt: "QA photo" },
  })) {
    await page.goto("/admin/?section=" + section + "&edit=new");
    for (const [name, value] of Object.entries(fields))
      await page.locator(".record-form [name=" + name + "]").fill(value);
    if (section === "album")
      await page
        .locator("input[name=photo]")
        .setInputFiles("public/images/faculty-logo.png");
    await page.getByRole("button", { name: "บันทึกรายการ" }).click();
    await expect(page).toHaveURL(/saved=1/);
    const name = Object.values(fields)[0];
    const remove = page.getByRole("button", {
      name: "ลบ " + name,
      exact: true,
    });
    await expect(remove).toBeVisible();
    if (section === "pages" || section === "programs") {
      const link = remove
        .locator(
          "xpath=ancestor::*[self::li or contains(@class,'course-row')][1]",
        )
        .locator('a[target="_blank"]')
        .first();
      const path = await link.getAttribute("href");
      await page.goto(path);
      await expect(
        page.getByRole("heading", { name, exact: true }).first(),
      ).toBeVisible();
      await page.goto("/admin/?section=" + section);
    }
    page.once("dialog", (d) => d.accept());
    await remove.click();
    await expect(page).toHaveURL(/removed=1/);
    console.log(section, "create and remove ok");
  }
}
