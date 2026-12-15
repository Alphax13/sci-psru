import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const albumId = "1362321582594163";
const source = `https://www.facebook.com/media/set/?set=a.${albumId}&type=3`;
const albumTitle = "ขอแสดงยินดีกับอาจารย์ บุคลากรและนักศึกษาที่ได้รับรางวัล 2569";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await page.goto(source, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.getByText(albumTitle, { exact: true }).waitFor({ timeout: 15000 });
  // Only the public album grid. Do not log in or collect comments/private payloads.
  const photos = await page
    .locator(`a[href*="set=a.${albumId}"]`)
    .evaluateAll((anchors) =>
      [...new Set(anchors.map((anchor) => anchor.href))].slice(0, 8),
    );
  if (!photos.length)
    throw new Error("No public album photos; previous snapshot was preserved");
  await mkdir("public/images/album", { recursive: true });
  const items = [];
  for (const href of photos) {
    const photo = new URL(href);
    const id = photo.searchParams.get("fbid");
    if (
      photo.origin !== "https://www.facebook.com" ||
      photo.pathname !== "/photo/" ||
      photo.searchParams.get("set") !== `a.${albumId}` ||
      !/^\d+$/.test(id || "")
    )
      throw new Error("Unexpected public photo link");
    await page.goto(href, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page
      .locator('img[src*=".fbcdn.net"]')
      .first()
      .waitFor({ state: "visible", timeout: 12000 });
    const image = await page
      .locator("img")
      .evaluateAll(
        (images) =>
          images
            .filter(
              (img) =>
                img.width >= 300 &&
                img.height >= 300 &&
                /^https:\/\/scontent-[a-z0-9-]+\.xx\.fbcdn\.net\//.test(
                  img.src,
                ),
            )
            .map((img) => ({ url: img.currentSrc || img.src }))[0],
      );
    if (!image) throw new Error(`Original public photo not visible: ${id}`);
    const response = await fetch(image.url, {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.startsWith("image/")
    )
      throw new Error(`Public photo download failed: ${id}`);
    const reader = response.body?.getReader();
    if (!reader) throw new Error("Missing public image body");
    const chunks = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 10_000_000) {
        await reader.cancel();
        throw new Error("Album media exceeds import limit");
      }
      chunks.push(value);
    }
    const output = await sharp(Buffer.concat(chunks), {
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize({
        width: 1080,
        height: 1400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer({ resolveWithObject: true });
    const url = `/images/album/${id}.webp`;
    await writeFile(`public${url}`, output.data);
    items.push({
      id,
      url,
      width: output.info.width,
      height: output.info.height,
      source: href,
      alt: `ภาพแสดงความยินดีจากอัลบั้มคณะ ภาพที่ ${items.length + 1}`,
    });
  }
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error("Duplicate photo IDs");
  const checkedAt = new Date().toISOString();
  await writeFile(
    "src/config/facebook-album.verified.json",
    JSON.stringify(
      { albumId, title: albumTitle, source, checkedAt, items },
      null,
      2,
    ) + "\n",
    "utf8",
  );
  console.log(
    JSON.stringify({
      imported: items.length,
      checkedAt,
      note: "Publicly accessible selection, not a complete album export",
    }),
  );
} finally {
  await browser.close();
}
