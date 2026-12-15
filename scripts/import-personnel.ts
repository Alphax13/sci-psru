import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import {
  extractPersonnel,
  personnelSources,
} from "../src/lib/integrations/personnel-source";
import { readLimitedText } from "../src/lib/integrations/response";

// Explicit maintenance import; no scraping occurs while serving the website.
async function main() {
  const checkedAt = new Date().toISOString();
  const groups = await Promise.all(
    personnelSources.map(async (source) => {
      const url = `https://science.psru.ac.th/${source.path}/`;
      const response = await fetch(url, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (
        !response.ok ||
        !response.headers.get("content-type")?.includes("text/html")
      ) {
        throw new Error(`Cannot read public directory: ${url}`);
      }
      const html = await readLimitedText(response, 4_000_000);
      return {
        id: source.id,
        label: source.label,
        source: url,
        items: extractPersonnel(html, source.id, url),
      };
    }),
  );
  await mkdir("public/images/personnel", { recursive: true });
  const images = [
    ...new Set(
      groups.flatMap((group) =>
        group.items.flatMap((item) =>
          item.sourceImage ? [item.sourceImage] : [],
        ),
      ),
    ),
  ];
  const localImages = new Map<string, string | null>();
  const failures: { url: string; reason: string }[] = [];
  let cursor = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (cursor < images.length) {
        const url = images[cursor++];
        const filename = `${createHash("sha256").update(url).digest("hex").slice(0, 20)}.webp`;
        const destination = `public/images/personnel/${filename}`;
        try {
          try {
            await readFile(destination);
          } catch {
            const response = await fetch(url, {
              redirect: "error",
              signal: AbortSignal.timeout(20000),
            });
            if (
              !response.ok ||
              !response.headers.get("content-type")?.startsWith("image/")
            )
              throw new Error(`HTTP ${response.status} or invalid media`);
            const reader = response.body?.getReader();
            if (!reader) throw new Error("Missing media body");
            const chunks: Uint8Array[] = [];
            let size = 0;
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              size += value.byteLength;
              if (size > 12_000_000) {
                await reader.cancel();
                throw new Error("Media exceeds import limit");
              }
              chunks.push(value);
            }
            await sharp(Buffer.concat(chunks), { limitInputPixels: 40_000_000 })
              .rotate()
              .resize({
                width: 360,
                height: 480,
                fit: "inside",
                withoutEnlargement: true,
              })
              .webp({ quality: 82 })
              .toFile(destination);
          }
          localImages.set(url, `/images/personnel/${filename}`);
        } catch (error) {
          localImages.set(url, null);
          failures.push({
            url,
            reason:
              error instanceof Error ? error.message : "Media unavailable",
          });
        }
      }
    }),
  );
  const snapshot = {
    checkedAt,
    groups: groups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({
        ...item,
        image: item.sourceImage
          ? (localImages.get(item.sourceImage) ?? null)
          : null,
      })),
    })),
    imageFailures: failures,
  };
  // Complete extraction is validated before replacing the previous snapshot.
  await writeFile(
    "src/config/personnel.verified.json",
    JSON.stringify(snapshot, null, 2) + "\n",
    "utf8",
  );
  console.log(
    JSON.stringify(
      {
        groups: groups.map((group) => ({
          id: group.id,
          entries: group.items.length,
        })),
        images: images.length,
        imageFailures: failures.length,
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
