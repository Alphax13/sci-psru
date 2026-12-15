import type { ResearchQuery } from "@/types/content";
export const researchIndexCodes = [
  "Q1",
  "Q2",
  "Q3",
  "Q4",
  "NATIONAL_PROCEEDING",
  "INTERNATIONAL_PROCEEDING",
  "TCI1",
  "TCI2",
  "TCI3",
  "ACI",
  "SCIMAGO",
  "COPYRIGHT",
  "PETTY_PATENT",
  "PATENT",
  "OTHER",
] as const;
type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
export function parseResearchQuery(params: Search): ResearchQuery {
  const year = first(params.year) || "";
  const index = first(params.index) || "";
  const page = first(params.page) || "1";
  return {
    q: (first(params.q) || "")
      .replace(/\p{Cc}/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120),
    year: /^(19|20)\d{2}$/.test(year) ? year : "",
    index: researchIndexCodes.some((code) => code === index) ? index : "",
    page: /^[1-9]\d{0,3}$/.test(page) ? Number(page) : 1,
  };
}
export function researchSearchParams(query: ResearchQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.year) params.set("year", query.year);
  if (query.index) params.set("index", query.index);
  if (query.page > 1) params.set("page", String(query.page));
  return params;
}
export function researchHref(
  query: ResearchQuery,
  override: Partial<ResearchQuery> = {},
): string {
  const params = researchSearchParams({ ...query, ...override });
  return `/research${params.size ? `?${params}` : ""}`;
}
