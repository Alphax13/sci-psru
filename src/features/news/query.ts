import type { NewsQuery } from "@/types/content";
export type NewsSearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
function boundedId(value: string | undefined, max: number): number | null {
  if (!value || !/^[1-9]\d{0,6}$/.test(value)) return null;
  const number = Number(value);
  return number <= max ? number : null;
}
export function parseNewsQuery(params: NewsSearchParams): NewsQuery {
  return {
    page: boundedId(first(params.page), 10000) ?? 1,
    category: boundedId(first(params.category), 1000000),
    q: (first(params.q) || "")
      .replace(/\p{Cc}/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120),
  };
}
export function newsHref(
  query: NewsQuery,
  overrides: Partial<NewsQuery> = {},
): string {
  const value = { ...query, ...overrides };
  const params = new URLSearchParams();
  if (value.q) params.set("q", value.q);
  if (value.category !== null) params.set("category", String(value.category));
  if (value.page > 1) params.set("page", String(value.page));
  const search = params.toString();
  return `/news${search ? `?${search}` : ""}`;
}
export function paginationWindow(page: number, totalPages: number): number[] {
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  return Array.from({ length: Math.min(5, totalPages) }, (_, i) => start + i);
}
