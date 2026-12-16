import "server-only";
import { db } from "./db";
import type {
  NewsPage,
  NewsCategory,
  ContentResult,
  NewsQuery,
} from "@/types/content";
export function categories(): ContentResult<NewsCategory> {
  const rows = db()
    .prepare(
      "SELECT c.id,c.name,count(a.id) AS n FROM categories c LEFT JOIN articles a ON (a.category=c.id OR EXISTS(SELECT 1 FROM article_categories x WHERE x.article=a.id AND x.category=c.id)) AND a.state='published' GROUP BY c.id ORDER BY c.id",
    )
    .all();
  return {
    state: "live",
    source: "/news",
    checkedAt: null,
    message: null,
    items: rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      slug: String(r.id),
      count: Number(r.n),
    })),
  };
}
export function newsPage(
  query: NewsQuery,
  perPage = 9,
  offset = (query.page - 1) * perPage,
): NewsPage {
  const args = [
    query.category,
    query.category,
    query.category,
    query.q,
    query.q,
  ];
  const where =
    "FROM articles a JOIN categories c ON a.category=c.id WHERE a.state='published' AND (? IS NULL OR a.category=? OR EXISTS(SELECT 1 FROM article_categories x WHERE x.article=a.id AND x.category=?)) AND (instr(lower(a.title),lower(?)) OR instr(lower(a.body),lower(?)))";
  const totalItems = Number(
    db()
      .prepare("SELECT count(*) AS n " + where)
      .get(...args)?.n,
  );
  const totalPages = Math.ceil(totalItems / perPage);
  const rows = db()
    .prepare(
      "SELECT a.id,a.title,a.published,a.category,c.name,substr(a.body,1,200) AS excerpt,a.image IS NOT NULL AS photo,a.alt,a.revision, (SELECT json_group_array(json_object('id',k.id,'name',k.name)) FROM article_categories x JOIN categories k ON k.id=x.category WHERE x.article=a.id AND x.category<>a.category) AS extra " +
        where +
        " ORDER BY a.published DESC,a.id DESC LIMIT ? OFFSET ?",
    )
    .all(...args, perPage, offset);
  return {
    state: "live",
    message: null,
    checkedAt: null,
    source: "/news",
    outOfRange: query.page > Math.max(1, totalPages),
    pagination: { page: query.page, perPage, totalItems, totalPages },
    items: rows.map((r) => ({
      id: Number(r.id),
      title: String(r.title),
      excerpt: String(r.excerpt),
      date: String(r.published),
      slug: String(r.id),
      url: "/news/" + r.id,
      categories: [
        { id: Number(r.category), name: String(r.name) },
        ...JSON.parse(String(r.extra)),
      ],
      image: r.photo
        ? {
            url: "/news/" + r.id + "/image?v=" + r.revision,
            alt: String(r.alt),
          }
        : null,
    })),
  };
}
export function latestNews(category: number | null = null) {
  return newsPage({ category, page: 1, q: "" }, 24);
}
