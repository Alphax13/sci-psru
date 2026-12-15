import { chromium } from "playwright";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Manual import of the public, rendered plugin. No login, private payload or API bypass.
const source = "https://www.facebook.com/science.psru.ac.th/";
const author = "คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม";
const plugin = new URL("https://www.facebook.com/plugins/page.php");
plugin.search = new URLSearchParams({
  href: source,
  tabs: "timeline",
  width: "500",
  height: "1000",
  small_header: "true",
  hide_cover: "true",
  show_facepile: "false",
}).toString();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 600, height: 1000 },
  });
  await page.goto(plugin.href, {
    waitUntil: "domcontentloaded",
    timeout: 25000,
  });
  await page
    .getByText(author, { exact: true })
    .first()
    .waitFor({ timeout: 20000 });
  const records = await page.locator("a").evaluateAll(
    (anchors, authorName) =>
      anchors
        .filter((anchor) => anchor.innerText.startsWith(`${authorName}\n`))
        .map((anchor) => {
          const lines = anchor.innerText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
          const caption = anchor
            .querySelector('[style*="-webkit-line-clamp"]')
            ?.textContent?.trim();
          return {
            caption,
            observedTimeLabel: lines[1] || null,
            sourcePage: anchor.href,
            imageUrl: anchor.querySelector("img")?.src || null,
          };
        }),
    author,
  );
  if (
    !records.length ||
    records.length > 10 ||
    records.some((record) => !record.caption)
  )
    throw new Error(
      "Public plugin structure changed; previous snapshot was preserved",
    );
  const checkedAt = new Date().toISOString();
  await mkdir("public/images/facebook", { recursive: true });
  const items = [];
  for (const record of records) {
    const caption = record.caption.replace(/\s+/g, " ").trim();
    const id = createHash("sha256").update(caption).digest("hex").slice(0, 20);
    let image = null;
    if (record.imageUrl) {
      const url = new URL(record.imageUrl);
      if (
        url.protocol !== "https:" ||
        !/^scontent-[a-z0-9-]+\.xx\.fbcdn\.net$/.test(url.hostname) ||
        url.username ||
        url.password ||
        url.port
      )
        throw new Error("Unexpected public media host");
      const response = await fetch(url, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (
        !response.ok ||
        !response.headers.get("content-type")?.startsWith("image/")
      )
        throw new Error(
          "Public image could not be verified; previous snapshot was preserved",
        );
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Missing media body");
      let bytes = 0;
      const chunks = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 8_000_000) {
          await reader.cancel();
          throw new Error("Media exceeds import limit");
        }
        chunks.push(value);
      }
      const output = await sharp(Buffer.concat(chunks), {
        limitInputPixels: 30_000_000,
      })
        .rotate()
        .resize({ width: 720, withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer({ resolveWithObject: true });
      const path = `/images/facebook/${id}.webp`;
      await writeFile(`public${path}`, output.data);
      image = {
        url: path,
        alt: "ภาพประกอบโพสต์จากเพจคณะวิทยาศาสตร์และเทคโนโลยี",
        width: output.info.width,
        height: output.info.height,
      };
    }
    const preview = caption
      .replace(
        /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\uFE0E\uFE0F\u200D]/gu,
        "",
      )
      .replace(/\*{3,}/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const graphemes = [
      ...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(preview),
    ].map((part) => part.segment);
    items.push({
      id,
      title:
        graphemes.slice(0, 200).join("") + (graphemes.length > 200 ? "…" : ""),
      publishedAt: null,
      permalink: null,
      source,
      observedTimeLabel: record.observedTimeLabel,
      image,
    });
  }
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error(
      "Duplicate public previews; previous snapshot was preserved",
    );
  await writeFile(
    "src/config/facebook-posts.verified.json",
    JSON.stringify(
      { checkedAt, source, method: "public-plugin-preview", items },
      null,
      2,
    ) + "\n",
    "utf8",
  );
  console.log(
    JSON.stringify({
      entries: items.length,
      images: items.filter((item) => item.image).length,
      checkedAt,
      note: "Preview snapshot only; published dates and post permalinks were not exposed",
    }),
  );
} finally {
  await browser.close();
}
