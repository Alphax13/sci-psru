// Retained only for regression tests of the retired static site.
import { z } from "zod";
import type { NewsItem, NewsPage, NewsQuery } from "@/types/content";

const rendered = z.object({ rendered: z.string().max(200_000) });
const postSchema = z.object({
  id: z.number().int().positive(),
  status: z.literal("publish"),
  title: rendered,
  excerpt: rendered,
  date_gmt: z.string(),
  slug: z.string(),
  link: z.string(),
  _embedded: z
    .object({
      "wp:featuredmedia": z
        .array(
          z.object({
            source_url: z.string().optional(),
            alt_text: z.string().optional(),
          }),
        )
        .optional(),
      "wp:term": z
        .array(
          z.array(
            z.object({
              id: z.number().int(),
              name: z.string(),
              taxonomy: z.string(),
            }),
          ),
        )
        .optional(),
    })
    .optional(),
});

function officialUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "science.psru.ac.th" &&
      !url.username &&
      !url.password &&
      !url.port
      ? url.href
      : null;
  } catch {
    return null;
  }
}
function plainText(value: string) {
  // This detached document is never inserted into the page; React renders text only.
  const doc = new DOMParser().parseFromString(value, "text/html");
  doc
    .querySelectorAll("script,style,iframe,object")
    .forEach((node) => node.remove());
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}
export function publicNewsEndpoint(query: NewsQuery, origin: string) {
  // Local preview reads the fixed official API; production remains same-origin.
  const base = origin === "https://science.psru.ac.th" ? origin : "https://science.psru.ac.th";
  const url = new URL("/wp-json/wp/v2/posts", base);
  url.search = new URLSearchParams({
    per_page: "9",
    page: String(query.page),
    _embed: "1",
    status: "publish",
    orderby: "date",
    order: "desc",
    ...(query.category ? { categories: String(query.category) } : {}),
    ...(query.q ? { search: query.q } : {}),
  }).toString();
  return url;
}
async function readJson(response: Response): Promise<unknown> {
  if (
    response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    throw new Error("Expected JSON");
  if (Number(response.headers.get("content-length")) > 2_000_000)
    throw new Error("Response too large");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Missing response");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 2_000_000) throw new Error("Response too large");
      chunks.push(chunk.value);
    }
  } finally {
    await reader.cancel();
  }
  const all = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(all));
}
const count = (value: string | null) =>
  value !== null && /^\d+$/.test(value) && Number.isSafeInteger(Number(value))
    ? Number(value)
    : null;

export async function fetchPublicNews(
  query: NewsQuery,
  origin: string,
  signal: AbortSignal,
): Promise<NewsPage> {
  const url = publicNewsEndpoint(query, origin);
  const response = await fetch(url, {
    credentials: "omit",
    redirect: "error",
    signal,
  });
  const raw = await readJson(response);
  const base: NewsPage = {
    state: "live",
    items: [],
    source: url.href,
    checkedAt: new Date().toISOString(),
    message: "ข่าวจาก WordPress คณะ",
    pagination: {
      page: query.page,
      perPage: 9,
      totalItems: count(response.headers.get("x-wp-total")),
      totalPages: count(response.headers.get("x-wp-totalpages")),
    },
    outOfRange: false,
  };
  if (
    response.status === 400 &&
    z
      .object({ code: z.literal("rest_post_invalid_page_number") })
      .safeParse(raw).success
  )
    return { ...base, outOfRange: true };
  if (!response.ok) throw new Error("News unavailable");
  base.items = z
    .array(postSchema)
    .max(9)
    .parse(raw)
    .flatMap((post): NewsItem[] => {
      const link = officialUrl(post.link);
      const date = new Date(`${post.date_gmt}Z`);
      if (!link || !Number.isFinite(date.getTime())) return [];
      const media = post._embedded?.["wp:featuredmedia"]?.[0];
      const image = media?.source_url ? officialUrl(media.source_url) : null;
      return [
        {
          id: post.id,
          title: plainText(post.title.rendered),
          excerpt: plainText(post.excerpt.rendered).slice(0, 260),
          date: date.toISOString(),
          slug: post.slug,
          url: link,
          categories: (post._embedded?.["wp:term"]?.flat() || [])
            .filter((term) => term.taxonomy === "category")
            .map((term) => ({ id: term.id, name: plainText(term.name) })),
          image:
            image && new URL(image).pathname.startsWith("/wp-content/uploads/")
              ? { url: image, alt: plainText(media?.alt_text || "") }
              : null,
        },
      ];
    });
  return base;
}
