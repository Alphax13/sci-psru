import { test, expect } from "@playwright/test";

test.skip(process.env.STATIC_TEST !== "true", "Requires the exported files served through Apache");

test("static pages, filters, mobile menu and legacy WordPress routing coexist", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [320,375,768,1024,1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 375) {
      const button = page.getByRole("button", { name: /เปิดเมนู/ });
      await button.click(); await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape"); await expect(page.getByRole("dialog")).toBeHidden();
    }
  }
  await page.goto("/programs/?q=เคมี");
  await expect(page.locator(".catalog-card")).toHaveCount(1);
  await page.getByRole("link", { name: "ดูรายละเอียด", exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("วท.บ.เคมี");
  await page.goto("/programs/?level=master"); await expect(page.locator(".catalog-card .catalog-level")).toHaveText(["ปริญญาโท"]);
  await page.goto("/personnel/?group=support");
  await expect(page.locator(".personnel-group-support")).toBeVisible();
  await expect(page.locator(".personnel-group-executive")).toHaveCount(0);
  await page.goto("/downloads/?q=ZZZ-no-such-document");
  await expect(page.getByText("ไม่พบเอกสารที่ตรงกับ", { exact: false })).toBeVisible();
  await page.goto("/research/");
  await expect(page.locator("form.research-search-panel")).toHaveAttribute("action", "https://sci-tech-research-portal.vercel.app/research");
  expect(errors).toEqual([]);
  for (const path of ["/?p=131", "/?rest_route=/wp/v2/posts", "/old-news-slug/", "/wp-login.php"]) {
    const response = await request.get(path); expect(await response.text()).toContain("WORDPRESS_");
  }
  for (const path of ["/etms/", "/etms-api/"]) expect(await (await request.get(path)).text()).toContain("PRESERVED_");
  for (const path of ["/index.txt", "/__next._tree.txt"]) {
    const response = await request.get(path); expect(response.status()).toBe(200); expect(await response.text()).not.toContain("WORDPRESS_");
  }
});

test("static news searches, paginates and shows honest API failure without HTML injection", async ({ page }) => {
  let mode: "ready" | "error" = "ready";
  await page.route("https://science.psru.ac.th/wp-json/wp/v2/posts?**", async (route) => {
    if (mode === "error") return route.fulfill({ status:503, contentType:"application/json", body:"{}" });
    const url = new URL(route.request().url());
    await route.fulfill({ contentType:"application/json", headers:{"x-wp-total":"10","x-wp-totalpages":"2", "access-control-expose-headers":"X-WP-Total, X-WP-TotalPages"}, body:JSON.stringify([{ id:991,status:"publish",date_gmt:"2026-12-14T01:00:00",slug:"static-test",link:"https://science.psru.ac.th/static-test/",title:{rendered:`<b>ข่าวทดสอบ ${url.searchParams.get("search") || "ทั่วไป"}</b><script>window.INJECTED=true</script>`},excerpt:{rendered:"ตัวอย่างสำหรับทดสอบเท่านั้น"} }]) });
  });
  await page.goto("/news/?q=วิทยาศาสตร์");
  await expect(page.locator(".news-archive")).toContainText("ข่าวทดสอบ วิทยาศาสตร์");
  expect(await page.evaluate(() => "INJECTED" in window)).toBe(false);
  await page.getByRole("link", { name:"ไปหน้าที่ 2", exact:true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator(".news-archive")).toContainText("ข่าวทดสอบ วิทยาศาสตร์");
  mode = "error";
  await page.goto("/news/?q=outage");
  await expect(page.locator("main")).toContainText("ขณะนี้โหลดข่าวไม่ได้");
});
