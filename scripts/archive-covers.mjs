import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
const dir = "data/archive";
const { posts } = JSON.parse(readFileSync(dir + "/published.json", "utf8"));
const ids = [
  ...new Set(posts.map((p) => p.featured_media).filter(Number.isSafeInteger)),
];
const run = promisify(execFile);
const host = "https://science.psru.ac.th";
const options = [
  "--silent",
  "--show-error",
  "--fail",
  "--max-time",
  "25",
  "--max-filesize",
  "10000000",
];
const media = [];
for (let i = 0; i < ids.length; i += 80) {
  const url =
    host +
    "/wp-json/wp/v2/media?per_page=80&include=" +
    ids.slice(i, i + 80).join(",") +
    "&_fields=id,source_url,media_details,alt_text";
  media.push(
    ...JSON.parse(
      execFileSync("curl", [...options, url], {
        encoding: "utf8",
        maxBuffer: 8000000,
      }),
    ),
  );
}
mkdirSync(dir + "/covers", { recursive: true });
async function worker() {
  for (let item = media.pop(); item; item = media.pop()) {
    if (!ids.includes(item.id)) continue;
    const target = dir + "/covers/" + item.id + ".webp";
    if (existsSync(target)) continue;
    const sizes = item.media_details?.sizes;
    const urls = new Set([
      sizes?.large?.source_url,
      sizes?.medium_large?.source_url,
      item.source_url,
      sizes?.medium?.source_url,
      sizes?.thumbnail?.source_url,
    ]);
    for (const source of urls) {
      if (!source) continue;
      const url = new URL(source);
      if (
        url.origin !== host ||
        url.username ||
        url.password ||
        !url.pathname.startsWith("/wp-content/uploads/")
      )
        continue;
      try {
        const { stdout } = await run("curl", [...options, url.href], {
          encoding: "buffer",
          maxBuffer: 10000000,
        });
        const image = sharp(stdout, { limitInputPixels: 24000000 });
        if (!["jpeg", "png", "webp"].includes((await image.metadata()).format))
          continue;
        const data = await image
          .rotate()
          .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
        writeFileSync(target, data, { flag: "wx" });
        break;
      } catch {
        continue;
      }
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(
  "Covers",
  ids.filter((id) => existsSync(dir + "/covers/" + id + ".webp")).length,
  "of",
  ids.length,
);
