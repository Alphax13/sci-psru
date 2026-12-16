import "server-only";
import { z } from "zod";
import { official } from "@/config/site";
import { newsPage, categories } from "@/lib/cms/news";
import { wpPost, plainText, safeOfficialUrl } from "@/lib/validation/content";
import type { NewsItem, NewsPage, NewsQuery } from "@/types/content";
import { positiveInteger, readLimitedJson } from "./response";

const published = wpPost.extend({
  id: z.number().int().positive(),
  excerpt: z.object({ rendered: z.string(), protected: z.literal(false) }),
});
const imageSizes = z.object({
  sizes: z.object({ medium_large: z.object({ source_url: z.string() }) }),
});

async function fetchArchive(): Promise<NewsItem[]> {
  const items = new Map<number, NewsItem>();
  const deadline = AbortSignal.timeout(24000);
  for (let page = 1; page <= 10; page++) {
    const url = new URL("/wp-json/wp/v2/posts", official);
    url.search = new URLSearchParams({
      status: "publish",
      per_page: "100",
      page: String(page),
      _embed: "wp:featuredmedia,wp:term",
      _fields:
        "id,title,link,date_gmt,status,excerpt,categories,slug,featured_media,_links,_embedded",
    }).toString();
    const response = await fetch(url, {
      redirect: "error",
      credentials: "omit",
      cache: "no-store",
      signal: AbortSignal.any([deadline, AbortSignal.timeout(12000)]),
    });
    const count = response.headers.get("x-wp-totalpages");
    if (!response.ok || !count || !/^(?:[0-9]|10)$/.test(count))
      throw Error("Invalid archive");
    const posts = z
      .array(z.unknown())
      .max(100)
      .parse(await readLimitedJson(response, 4194304));
    if (!posts.length && Number(count)) throw Error("Incomplete archive");
    for (const raw of posts) {
      const post = published.safeParse(raw);
      if (!post.success) continue;
      const p = post.data;
      const url = safeOfficialUrl(p.link);
      const title = plainText(p.title.rendered);
      const date = new Date(p.date_gmt + "Z");
      if (!url || !title || !Number.isFinite(date.getTime())) continue;
      const media = p._embedded?.["wp:featuredmedia"]?.[0];
      const size = imageSizes.safeParse(media?.media_details);
      const src = safeOfficialUrl(
        size.success
          ? size.data.sizes.medium_large.source_url
          : media?.source_url || "",
      );
      items.set(p.id, {
        id: -p.id,
        title,
        slug: p.slug,
        url,
        date: date.toISOString(),
        excerpt: plainText(p.excerpt.rendered).slice(0, 260),
        categories: (p._embedded?.["wp:term"]?.flat() ?? [])
          .filter((term) => term.taxonomy === "category")
          .map((term) => ({ id: term.id, name: plainText(term.name) })),
        image:
          src && new URL(src).pathname.startsWith("/wp-content/uploads/")
            ? { url: src, alt: plainText(media?.alt_text || "") }
            : null,
      });
    }
    if (page >= Number(count)) break;
  }
  return [...items.values()];
}

type Snapshot = Pick<NewsPage, "items" | "checkedAt" | "message">;
const empty: Snapshot = { items: [], checkedAt: null, message: null };
let snapshot = empty;
let expires = 0;
let pending: Promise<Snapshot> | undefined;
async function archive() {
  if (process.env.WORDPRESS_NEWS_ENABLED === "false") return empty;
  if (Date.now() < expires) return snapshot;
  pending ??= fetchArchive()
    .then((items) => {
      expires =
        Date.now() +
        1000 *
          positiveInteger(process.env.CONTENT_REVALIDATE_SECONDS, 900, 86400);
      return (snapshot = {
        items,
        checkedAt: new Date().toISOString(),
        message: null,
      });
    })
    .catch(() => {
      expires = Date.now() + 60000;
      if (
        !snapshot.checkedAt ||
        Date.now() - Date.parse(snapshot.checkedAt) > 172800000
      )
        snapshot = empty;
      return (snapshot = {
        ...snapshot,
        message: snapshot.checkedAt
          ? "WordPress ขัดข้อง แสดงข่าวที่บันทึกไว้ล่าสุด"
          : "ยังโหลดข่าวจาก WordPress ไม่ได้ กรุณาลองอีกครั้ง",
      });
    })
    .finally(() => {
      pending = undefined;
    });
  return pending;
}

export async function publicNews(query: NewsQuery, perPage = 9) {
  const remote = await archive();
  const taxonomy = categories();
  const groups = new Map(taxonomy.items.map((c) => [c.id, c]));
  const term = query.q.toLowerCase();
  const matches = remote.items.filter((item) => {
    for (const category of item.categories) {
      const group = groups.get(category.id) ?? {
        ...category,
        slug: String(category.id),
        count: 0,
      };
      group.count = (group.count ?? 0) + 1;
      groups.set(category.id, group);
    }
    return (
      (!query.category ||
        item.categories.some((c) => c.id === query.category)) &&
      (item.title + " " + item.excerpt).toLowerCase().includes(term)
    );
  });
  // Only read local rows that can still land in this page after merging.
  const offset = (query.page - 1) * perPage;
  const start = Math.max(0, offset - matches.length);
  const local = newsPage(query, perPage + offset - start, start);
  const totalItems = (local.pagination.totalItems ?? 0) + matches.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const items = [...matches, ...local.items].sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date) || b.id - a.id,
  );
  const news: NewsPage = {
    state: remote.checkedAt
      ? "cached"
      : remote.message && !totalItems
        ? "unavailable"
        : "live",
    source: "/news",
    checkedAt: remote.checkedAt,
    message: remote.message,
    items: items.slice(offset - start, offset - start + perPage),
    pagination: { page: query.page, perPage, totalItems, totalPages },
    outOfRange: query.page > Math.max(1, totalPages),
  };
  return { news, categories: { ...taxonomy, items: [...groups.values()] } };
}
