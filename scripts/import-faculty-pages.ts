import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname } from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { parseDocument } from "htmlparser2";
import { findAll, textContent, getInnerHTML } from "domutils";
import { facultyPageRoutes } from "../src/config/faculty-routes";
import { sanitizeFacultyContent } from "../src/lib/validation/faculty-content";
import { plainText } from "../src/lib/validation/content";
import {
  readLimitedJson,
  readLimitedText,
} from "../src/lib/integrations/response";

const origin = "https://science.psru.ac.th";
const checkedAt = new Date().toISOString();
const rawPage = z.object({
  id: z.number().int().positive(),
  status: z.literal("publish"),
  link: z.url(),
  title: z.object({ rendered: z.string() }),
  content: z.object({ rendered: z.string().max(1_000_000) }),
});
const assets: Record<string, string> = {};
const failures: { url: string; reason: string }[] = [];
function escape(value: string) {
  return value.replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ]!,
  );
}
async function get(url: string) {
  const parsed = new URL(url);
  if (parsed.origin !== origin || parsed.username || parsed.password)
    throw new Error("Unapproved import URL");
  const response = await fetch(url, {
    redirect: "error",
    credentials: "omit",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response;
}
async function json(url: string) {
  const response = await get(url);
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error("Invalid JSON MIME");
  return readLimitedJson(response, 6_000_000);
}
async function importAsset(source: string) {
  if (assets[source]) return;
  let url: URL;
  try {
    url = new URL(source);
  } catch {
    return;
  }
  // Legacy uploads have identical public paths on the current verified host.
  if (url.hostname === "202.29.80.54") url = new URL(url.pathname, origin);
  if (
    url.origin !== origin ||
    !url.pathname.startsWith("/wp-content/uploads/") ||
    url.search ||
    url.username ||
    url.password
  )
    return;
  const extension = extname(url.pathname).toLowerCase();
  const image = [".png", ".jpg", ".jpeg", ".webp"].includes(extension);
  if (
    !image &&
    ![".pdf", ".doc", ".docx", ".xls", ".xlsx", ".zip"].includes(extension)
  )
    return;
  const hash = createHash("sha256").update(url.href).digest("hex").slice(0, 20);
  const local = image
    ? `/images/faculty/${hash}.webp`
    : `/files/faculty/${hash}${extension}`;
  try {
    try {
      await readFile(`public${local}`);
    } catch {
      const response = await get(url.href);
      const mime = response.headers.get("content-type") || "";
      if (image ? !mime.startsWith("image/") : /text\/|html|json/.test(mime))
        throw new Error(`Invalid asset MIME ${mime}`);
      const reader = response.body!.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 25_000_000) {
          await reader.cancel();
          throw new Error("Asset limit exceeded");
        }
        chunks.push(value);
      }
      let bytes = Buffer.concat(chunks);
      if (image)
        bytes = await sharp(bytes, { limitInputPixels: 40_000_000 })
          .rotate()
          .resize({
            width: 1800,
            height: 2400,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 88 })
          .toBuffer();
      else if (
        extension === ".pdf" &&
        !bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))
      )
        throw new Error("Invalid PDF signature");
      else if (
        [".docx", ".xlsx", ".zip"].includes(extension) &&
        bytes.readUInt16LE(0) !== 0x4b50
      )
        throw new Error("Invalid Office ZIP signature");
      await writeFile(`public${local}`, bytes);
    }
    assets[source] = local;
    assets[url.href] = local;
  } catch (error) {
    failures.push({
      url: source,
      reason: error instanceof Error ? error.message : "Import failed",
    });
  }
}

async function main() {
  await Promise.all([
    mkdir("public/images/faculty", { recursive: true }),
    mkdir("public/files/faculty", { recursive: true }),
  ]);
  const raw = z
    .array(rawPage)
    .max(100)
    .parse(await json(`${origin}/wp-json/wp/v2/pages?per_page=100`));
  const pages = facultyPageRoutes.map((route) => {
    const page = raw.find((page) => page.id === route.id);
    if (
      !page ||
      page.link.toLowerCase() !==
        new URL(route.sourcePath, origin).href.toLowerCase()
    )
      throw new Error(`Page identity mismatch: ${route.id}`);
    return {
      ...route,
      title: plainText(page.title.rendered),
      source: page.link,
      raw: page.content.rendered,
      kind: route.path === "/downloads" ? "downloads" : "page",
      documents: [] as {
        group: string;
        task: string;
        title: string;
        source: string;
        url: string | null;
      }[],
    };
  });
  const sources = new Set<string>();
  for (const page of pages) {
    const dom = parseDocument(page.raw);
    for (const el of findAll(
      (el) => el.name === "img" || el.name === "a",
      dom.children,
    )) {
      const value = el.attribs[el.name === "img" ? "src" : "href"];
      if (value) sources.add(value);
    }
    if (page.kind === "downloads") {
      for (const row of findAll((el) => el.name === "tr", dom.children)) {
        const cells = findAll((el) => el.name === "td", row.children);
        const anchor =
          cells[3] && findAll((el) => el.name === "a", cells[3].children)[0];
        if (cells.length !== 4 || !anchor) continue;
        page.documents.push({
          group: plainText(textContent(cells[0])),
          task: plainText(textContent(cells[1])),
          title: plainText(textContent(cells[2])),
          source: anchor.attribs.href,
          url: null,
        });
      }
      if (page.documents.length < 10)
        throw new Error("Download source structure changed");
    }
    // Replace third party embeds with an explicit source link; do not embed trackers.
    page.raw = page.raw.replace(
      /<iframe\b[^>]*src="([^"]+)"[^>]*>[\s\S]*?<\/iframe>/gi,
      (_all, src: string) =>
        `<p><a href="${escape(src)}">${page.path === "/contact" ? "เปิดแผนที่" : "เปิดสื่อฉบับเต็ม"}</a></p>`,
    );
  }
  const gallerySchema = z.object({
    id: z.number().int().positive(),
    status: z.literal("publish"),
    link: z.url(),
    title: z.object({ rendered: z.string() }),
    date_gmt: z.string(),
  });
  const galleries = z
    .array(gallerySchema)
    .max(30)
    .parse(await json(`${origin}/wp-json/wp/v2/gallery?per_page=100`));
  const galleryPages: {
    id: number;
    path: string;
    title: string;
    source: string;
    raw: string;
    date: string;
  }[] = [];
  for (const gallery of galleries) {
    const html = await readLimitedText(await get(gallery.link), 6_000_000);
    const dom = parseDocument(html);
    const widgets = findAll(
      (el) => el.attribs["data-widget_type"] === "gallery.default",
      dom.children,
    );
    const photos = [
      ...new Set(
        widgets
          .flatMap((widget) =>
            findAll((el) => el.name === "a", widget.children).map(
              (el) => el.attribs.href,
            ),
          )
          .filter((url) => url?.startsWith(`${origin}/wp-content/uploads/`)),
      ),
    ];
    if (!photos.length)
      throw new Error(`No public photos in gallery ${gallery.id}`);
    photos.forEach((url) => sources.add(url));
    galleryPages.push({
      id: gallery.id,
      path: `/gallery/${gallery.id}`,
      title: plainText(gallery.title.rendered),
      source: gallery.link,
      raw: photos
        .map(
          (url, i) =>
            `<figure><img src="${escape(url)}" alt="${escape(plainText(gallery.title.rendered))} ภาพที่ ${i + 1}"></figure>`,
        )
        .join(""),
      date: `${gallery.date_gmt}Z`,
    });
  }
  let cursor = 0;
  const urls = [...sources];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (cursor < urls.length) await importAsset(urls[cursor++]);
    }),
  );
  async function render(html: string, title: string) {
    const dom = parseDocument(html);
    const images = findAll((el) => el.name === "img", dom.children);
    for (const [index, image] of images.entries()) {
      const local = assets[image.attribs.src];
      if (!local?.startsWith("/images/faculty/")) continue;
      const meta = await sharp(`public${local}`).metadata();
      image.attribs.width = String(meta.width);
      image.attribs.height = String(meta.height);
      if (!image.attribs.alt) image.attribs.alt = `${title} ภาพที่ ${index + 1}`;
    }
    return sanitizeFacultyContent(getInnerHTML(dom), assets)
      .replace(/>\s+</g, "><")
      .trim();
  }
  const imported = await Promise.all(
    pages.map(async (page) => ({
      id: page.id,
      path: page.path,
      title: page.title,
      source: page.source,
      html: page.kind === "downloads" ? "" : await render(page.raw, page.title),
      kind: page.kind,
      documents: page.documents.map((doc) => ({
        ...doc,
        url: assets[doc.source] ?? null,
      })),
      date: null,
    })),
  );
  const galleryItems = await Promise.all(
    galleryPages.map(async (page) => ({
      id: page.id,
      path: page.path,
      title: page.title,
      source: page.source,
      html: await render(page.raw, page.title),
      kind: "gallery",
      documents: [],
      date: page.date,
    })),
  );
  const snapshot = {
    checkedAt,
    pages: [...imported, ...galleryItems],
    assets,
    failures,
  };
  await writeFile(
    "src/config/faculty-pages.verified.json",
    `${JSON.stringify(snapshot, null, 2)}\n`,
  );
  console.log(
    JSON.stringify(
      {
        pages: snapshot.pages.length,
        documents: imported.flatMap((page) => page.documents).length,
        assets: Object.keys(assets).length,
        failures,
      },
      null,
      2,
    ),
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
