import "server-only";
import { z } from "zod";
import { values, mapping } from "@/lib/cms/db";
import type { ContentResult } from "@/types/content";

export const facebookAlbumUrl =
  "https://www.facebook.com/media/set/?set=a.1362321582594163&type=3";
const photoSchema = z.object({
  id: z.string().regex(/^\d+$/),
  url: z.string().regex(/^\/images\/album\/\d+\.webp$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(1),
  source: z.url().refine((value) => {
    const url = new URL(value);
    return (
      url.origin === "https://www.facebook.com" &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname === "/photo/" &&
      url.searchParams.get("set") === "a.1362321582594163"
    );
  }),
});
const schema = z.object({
  albumId: z.literal("1362321582594163"),
  title: z.string().min(1),
  source: z.literal(facebookAlbumUrl),
  checkedAt: z.iso.datetime(),
  items: z.array(photoSchema).min(1).max(12),
});
export type AlbumPhoto = z.infer<typeof photoSchema>;
export function getFacebookAlbum(): ContentResult<AlbumPhoto> & {
  title: string | null;
} {
  const unavailable = {
    state: "unavailable" as const,
    title: null,
    items: [],
    source: facebookAlbumUrl,
    checkedAt: null,
    message: "ยังไม่สามารถแสดงภาพอัลบั้มได้ เปิดดูภาพที่ Facebook ต้นทางได้โดยตรง",
  };
  if (process.env.FACEBOOK_ALBUM_ENABLED === "false") return unavailable;
  const result = schema.safeParse({
    ...mapping("meta").album,
    items: values("album"),
  });
  if (!result.success) return unavailable;
  const { items, title, checkedAt } = result.data;
  if (
    new Set(items.map((item) => item.id)).size !== items.length ||
    items.some(
      (item) =>
        item.url !== `/images/album/${item.id}.webp` ||
        new URL(item.source).searchParams.get("fbid") !== item.id,
    )
  )
    return unavailable;
  return {
    state: "cached",
    items,
    title,
    source: facebookAlbumUrl,
    checkedAt,
    message: "",
  };
}
