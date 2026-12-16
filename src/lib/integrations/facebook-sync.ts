import "server-only";
import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import sharp from "sharp";
import { z } from "zod";
import { facebookPageUrl } from "@/config/site";
import { db, mapping, records, transaction } from "@/lib/cms/db";
import { readLimitedJson } from "./response";

const interval = 30 * 60_000;
const graphPost = z.object({
  id: z.string().regex(/^\d+_\d+$/),
  message: z.string().optional(),
  story: z.string().optional(),
  created_time: z.string().refine((v) => Number.isFinite(Date.parse(v))),
  permalink_url: z.url().refine((value) => {
    const url = new URL(value);
    return (
      url.origin === "https://www.facebook.com" &&
      !url.username &&
      !url.password &&
      !url.searchParams.has("access_token")
    );
  }),
  full_picture: z.string().nullish(),
  is_published: z.boolean(),
  is_hidden: z.boolean(),
  privacy: z.object({ value: z.string() }),
});
export function facebookSettings() {
  const pageId = process.env.FACEBOOK_PAGE_ID?.trim();
  const version = process.env.FACEBOOK_GRAPH_VERSION || "v27.0";
  const enabled =
    process.env.FACEBOOK_POSTS_ENABLED !== "false" &&
    process.env.FACEBOOK_EMBED_ENABLED !== "false";
  const problem = !enabled
    ? "ปิดการแสดงโพสต์ Facebook อยู่"
    : !process.env.FACEBOOK_PAGE_ACCESS_TOKEN?.trim()
      ? "ยังไม่ได้ตั้งค่า FACEBOOK_PAGE_ACCESS_TOKEN"
      : pageId && !/^\d+$/.test(pageId)
        ? "ตรวจสอบ FACEBOOK_PAGE_ID"
        : !/^v\d{1,3}\.\d+$/.test(version)
          ? "ตรวจสอบ FACEBOOK_GRAPH_VERSION"
          : null;
  return {
    problem,
    pageId,
    version,
    auto: process.env.FACEBOOK_AUTO_SYNC !== "false",
  };
}
type Status = {
  attempt?: number;
  result?: "running" | "success" | "error" | "access" | "empty";
  count?: number;
  missing?: number;
};
export function facebookStatus(): Status {
  const row = db()
    .prepare(
      "SELECT payload FROM content WHERE section='sync' AND code='facebook'",
    )
    .get();
  return row ? JSON.parse(String(row.payload)) : {};
}
function setStatus(status: Status) {
  db()
    .prepare(
      "INSERT INTO content(section,code,payload) VALUES('sync','facebook',?) ON CONFLICT(section,code) DO UPDATE SET payload=excluded.payload",
    )
    .run(JSON.stringify(status));
}
class AccessError extends Error {}
async function graph(path: string, fields: string, version: string) {
  const url = new URL("https://graph.facebook.com/" + version + "/" + path);
  url.searchParams.set("fields", fields);
  if (path.endsWith("published_posts")) url.searchParams.set("limit", "10");
  const response = await fetch(url, {
    headers: {
      Authorization: "Bearer " + process.env.FACEBOOK_PAGE_ACCESS_TOKEN!.trim(),
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if ([400, 401, 403].includes(response.status)) throw new AccessError();
  if (!response.ok) throw Error();
  return readLimitedJson(response, 2_000_000);
}
async function download(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    !url.hostname.endsWith(".fbcdn.net")
  )
    throw Error();
  const response = await fetch(url, {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (
    !response.ok ||
    !response.body ||
    !/^image\/(jpeg|png|webp)\b/i.test(
      response.headers.get("content-type") || "",
    )
  )
    throw Error();
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of Readable.fromWeb(
    response.body as import("node:stream/web").ReadableStream,
  )) {
    bytes += chunk.length;
    if (bytes > 6_000_000) throw Error();
    chunks.push(chunk);
  }
  const input = sharp(Buffer.concat(chunks), { limitInputPixels: 24000000 });
  if (!["jpeg", "png", "webp"].includes((await input.metadata()).format))
    throw Error();
  return input
    .rotate()
    .resize(960, 960, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
}
type SyncUpdate = {
  id: string;
  title: string;
  p: z.infer<typeof graphPost>;
  photo: Awaited<ReturnType<typeof download>> | null;
};
export async function syncFacebook(manual = false) {
  const { problem, auto, pageId, version } = facebookSettings();
  if (problem || (!manual && !auto)) return "disabled";
  const attempt = Date.now();
  const acquired = transaction(() => {
    const previous = facebookStatus();
    const elapsed = attempt - (previous.attempt ?? 0);
    if (previous.result === "running" && elapsed < 180000) return false;
    if (!manual && elapsed < interval) return false;
    setStatus({ attempt, result: "running" });
    return true;
  });
  if (!acquired) return "busy";
  try {
    const page = z
      .object({ id: z.string().regex(/^\d+$/), username: z.string() })
      .parse(await graph("me", "id,username", version));
    if (
      (pageId && page.id !== pageId) ||
      page.username.toLowerCase() !==
        new URL(facebookPageUrl).pathname.split("/")[1]
    )
      throw new AccessError();
    const { data } = z
      .object({ data: z.array(graphPost).max(10) })
      .parse(
        await graph(
          page.id + "/published_posts",
          "id,message,story,created_time,permalink_url,full_picture,is_published,is_hidden,privacy",
          version,
        ),
      );
    if (
      new Set(data.map((p) => p.id)).size !== data.length ||
      data.some((p) => !p.id.startsWith(page.id + "_"))
    )
      throw Error();
    const posts = data.filter(
      (p) => p.is_published && !p.is_hidden && p.privacy.value === "EVERYONE",
    );
    const updates: SyncUpdate[] = [];
    let missing = 0;
    for (const p of posts) {
      const id = createHash("sha256").update(p.id).digest("hex").slice(0, 20);
      const title = (
        p.message?.trim() ||
        p.story?.trim() ||
        "โพสต์จาก Facebook คณะ"
      ).slice(0, 1500);
      const photo = p.full_picture
        ? await download(p.full_picture).catch(() => null)
        : null;
      if (p.full_picture && !photo) missing++;
      updates.push({ id, title, p, photo });
    }
    transaction((sql) => {
      if (facebookStatus().attempt !== attempt) throw Error();
      const existing = new Map(
        records("facebook").map((r) => [r.code, r.data]),
      );
      const put = sql.prepare(
        "INSERT INTO content(section,code,payload) VALUES('facebook',?,?) ON CONFLICT(section,code) DO UPDATE SET payload=excluded.payload,revision=revision+1",
      );
      const removeImage = sql.prepare(
        "DELETE FROM facebook_images WHERE code=?",
      );
      for (const [code, old] of existing) {
        if (updates.some((u) => u.id === code) || old.inactive) continue;
        put.run(code, JSON.stringify({ ...old, inactive: true, image: null }));
        removeImage.run(code);
      }
      for (const { id, title, p, photo } of updates) {
        const old = existing.get(id);
        const image = photo
          ? {
              url: "/facebook/image/" + id + ".webp",
              alt: "",
              width: photo.info.width,
              height: photo.info.height,
            }
          : p.full_picture
            ? (old?.image ?? null)
            : null;
        if (photo)
          sql
            .prepare("INSERT OR REPLACE INTO facebook_images VALUES(?,?)")
            .run(id, photo.data);
        if (!image) removeImage.run(id);
        put.run(
          id,
          JSON.stringify({
            id,
            title: old?.customTitle ? old.title : title,
            customTitle: !!old?.customTitle,
            hidden: !!old?.hidden,
            source: facebookPageUrl,
            permalink: p.permalink_url,
            publishedAt: new Date(p.created_time).toISOString(),
            observedTimeLabel: null,
            image,
          }),
        );
      }
      sql
        .prepare(
          "UPDATE content SET payload=? WHERE section='meta' AND code='facebook'",
        )
        .run(
          JSON.stringify({
            ...mapping("meta").facebook,
            method: "graph-api",
            checkedAt: new Date().toISOString(),
          }),
        );
      setStatus({
        attempt,
        result: updates.length ? "success" : "empty",
        count: updates.length,
        missing,
      });
      sql
        .prepare("INSERT INTO audit(action,target) VALUES(?,?)")
        .run(manual ? "sync" : "auto-sync", "facebook");
    });
    return updates.length ? "success" : "empty";
  } catch (error) {
    const result = error instanceof AccessError ? "access" : "error";
    if (facebookStatus().attempt === attempt) setStatus({ attempt, result });
    return result;
  }
}
