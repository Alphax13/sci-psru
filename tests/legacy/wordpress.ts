import "server-only";
import { z } from "zod";
import { official } from "@/config/site";
import { plainText, safeOfficialUrl, wpPost } from "@/lib/validation/content";
import { parseNewsQuery } from "@/features/news/query";
import { readLimitedJson, isJsonResponse } from "@/lib/integrations/response";
import type {
  ContentResult,
  NewsCategory,
  NewsItem,
  NewsPage,
  NewsQuery,
} from "@/types/content";
export function positiveInteger(
  value: string | undefined,
  fallback: number,
  max: number,
) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
}
const endpoint = (resource: "posts" | "categories") =>
  new URL(`/wp-json/wp/v2/${resource}`, official).href;
function wordpressFetch(url: URL) {
  return fetch(url, {
    method: "GET",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(
      positiveInteger(process.env.CONTENT_TIMEOUT_MS, 8000, 15000),
    ),
    next: {
      revalidate: positiveInteger(
        process.env.CONTENT_REVALIDATE_SECONDS,
        900,
        86400,
      ),
      tags: ["wordpress-news"],
    },
  });
}
function countHeader(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  const count = Number(value);
  return Number.isSafeInteger(count) ? count : null;
}
function normalizePost(post: z.infer<typeof wpPost>): NewsItem[] {
  const url = safeOfficialUrl(post.link);
  const date = new Date(`${post.date_gmt}Z`);
  if (!url || !Number.isFinite(date.getTime())) return [];
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  const imageUrl = media?.source_url ? safeOfficialUrl(media.source_url) : null;
  return [
    {
      id: post.id,
      title: plainText(post.title.rendered),
      excerpt: plainText(post.excerpt.rendered).slice(0, 260),
      slug: post.slug,
      url,
      date: date.toISOString(),
      categories: (post._embedded?.["wp:term"]?.flat() || [])
        .filter((t) => t.taxonomy === "category")
        .map((t) => ({ id: t.id, name: plainText(t.name) })),
      image:
        imageUrl &&
        new URL(imageUrl).pathname.startsWith("/wp-content/uploads/")
          ? { url: imageUrl, alt: plainText(media?.alt_text || "") }
          : null,
    },
  ];
}
export async function getWordpressPage(
  options: Partial<NewsQuery> & { perPage?: number } = {},
): Promise<NewsPage> {
  const query = parseNewsQuery({
    page: String(options.page ?? 1),
    category: options.category ? String(options.category) : undefined,
    q: options.q,
  });
  const perPage = positiveInteger(String(options.perPage ?? 9), 9, 12);
  const source = endpoint("posts");
  const unavailable: NewsPage = {
    state: "unavailable",
    items: [],
    source,
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถโหลดข่าวจากเว็บไซต์คณะได้ กรุณาอ่านข่าวจากเว็บไซต์ต้นทาง",
    pagination: {
      page: query.page,
      perPage,
      totalItems: null,
      totalPages: null,
    },
    outOfRange: false,
  };
  if (process.env.WORDPRESS_ENABLED === "false") return unavailable;
  try {
    const url = new URL(source);
    url.search = new URLSearchParams({
      per_page: String(perPage),
      page: String(query.page),
      _embed: "1",
      status: "publish",
      orderby: "date",
      order: "desc",
      ...(query.category ? { categories: String(query.category) } : {}),
      ...(query.q ? { search: query.q } : {}),
    }).toString();
    const response = await wordpressFetch(url);
    if (!isJsonResponse(response)) return unavailable;
    const raw = await readLimitedJson(response, 2_000_000);
    if (
      response.status === 400 &&
      z
        .object({ code: z.literal("rest_post_invalid_page_number") })
        .safeParse(raw).success
    ) {
      return {
        ...unavailable,
        state: "cached",
        checkedAt: new Date().toISOString(),
        outOfRange: true,
        message: "เลขหน้าที่เลือกเกินจำนวนหน้าของข่าวที่มีอยู่",
      };
    }
    if (!response.ok) return unavailable;
    const posts = z.array(wpPost).max(12).parse(raw);
    return {
      state: "cached",
      items: posts.flatMap(normalizePost),
      source,
      checkedAt: new Date().toISOString(),
      message: "ข้อมูลจาก WordPress คณะ · อาจเป็นข้อมูลแคชตามรอบอัปเดต",
      pagination: {
        page: query.page,
        perPage,
        totalItems: countHeader(response.headers.get("x-wp-total")),
        totalPages: countHeader(response.headers.get("x-wp-totalpages")),
      },
      outOfRange: false,
    };
  } catch {
    return unavailable;
  }
}
export async function getWordpressNews(
  category?: number,
): Promise<ContentResult<NewsItem>> {
  return getWordpressPage({
    category: category ?? null,
    perPage: category ? 3 : 6,
  });
}
const categorySchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  count: z.number().int().nonnegative().optional(),
});
export async function getWordpressCategories(): Promise<
  ContentResult<NewsCategory>
> {
  const source = endpoint("categories");
  const unavailable: ContentResult<NewsCategory> = {
    state: "unavailable",
    items: [],
    source,
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถโหลดหมวดหมู่ข่าวได้ แต่ยังค้นหาข่าวด้วยคำสำคัญได้",
  };
  if (process.env.WORDPRESS_ENABLED === "false") return unavailable;
  try {
    const url = new URL(source);
    url.search = new URLSearchParams({
      per_page: "100",
      hide_empty: "true",
      orderby: "name",
      order: "asc",
    }).toString();
    const response = await wordpressFetch(url);
    if (!response.ok || !isJsonResponse(response)) return unavailable;
    const categories = z
      .array(categorySchema)
      .max(100)
      .parse(await readLimitedJson(response, 2_000_000));
    return {
      state: "cached",
      source,
      checkedAt: new Date().toISOString(),
      message: null,
      items: categories.map((c) => ({
        id: c.id,
        name: plainText(c.name),
        slug: c.slug,
        count: c.count ?? null,
      })),
    };
  } catch {
    return unavailable;
  }
}
