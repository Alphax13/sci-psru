import "server-only";
import { z } from "zod";
import { values, mapping } from "@/lib/cms/db";
import { facebookPageUrl } from "@/config/site";
import type { ContentResult } from "@/types/content";

const postSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{20}$/),
  title: z.string().min(1).max(1500),
  publishedAt: z.iso.datetime().nullable(),
  permalink: z
    .url()
    .refine((value) => {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        url.hostname === "www.facebook.com" &&
        !url.username &&
        !url.password &&
        !url.port
      );
    })
    .nullable(),
  source: z.literal(facebookPageUrl),
  observedTimeLabel: z.string().nullable(),
  image: z
    .object({
      url: z
        .string()
        .regex(/^\/(?:images\/facebook|facebook\/image)\/[a-f0-9]{20}\.webp$/),
      alt: z.string(),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })
    .nullable(),
});
const snapshotSchema = z.object({
  checkedAt: z.iso.datetime(),
  source: z.literal(facebookPageUrl),
  method: z.enum(["public-plugin-preview", "graph-api"]),
  items: z.array(postSchema).max(10),
});
export type FacebookPost = z.infer<typeof postSchema>;
export function getFacebookPosts(): ContentResult<FacebookPost> {
  const unavailable: ContentResult<FacebookPost> = {
    state: "unavailable",
    items: [],
    source: facebookPageUrl,
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถแสดงโพสต์ได้ ติดตามข้อมูลจากเพจ Facebook ของคณะ",
  };
  if (
    process.env.FACEBOOK_POSTS_ENABLED === "false" ||
    process.env.FACEBOOK_EMBED_ENABLED === "false"
  )
    return unavailable;
  const result = snapshotSchema.safeParse({
    ...mapping("meta").facebook,
    items: values("facebook")
      .filter((p) => !p.hidden && !p.inactive)
      .sort((a, b) =>
        String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")),
      )
      .slice(0, 5),
  });
  if (
    !result.success ||
    new Set(result.data.items.map((item) => item.id)).size !==
      result.data.items.length
  )
    return unavailable;
  return {
    state: "cached",
    items: result.data.items,
    source: facebookPageUrl,
    checkedAt: result.data.checkedAt,
    message: result.data.items.length
      ? "สำเนาโพสต์จากเพจ Facebook ของคณะ ณ วันที่ตรวจสอบ ไม่ใช่ข้อมูลสด"
      : "ยังไม่มีโพสต์ที่เปิดให้แสดง",
  };
}
