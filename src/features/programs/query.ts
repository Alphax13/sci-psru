import type { ProgramDetails } from "@/types/content";
export type ProgramQuery = {
  q: string;
  level: "all" | ProgramDetails["level"];
};
type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
export function parseProgramQuery(params: Search): ProgramQuery {
  const level = first(params.level);
  return {
    q: (first(params.q) || "")
      .replace(/\p{Cc}/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120),
    level:
      level === "bachelor" || level === "master" || level === "doctoral"
        ? level
        : "all",
  };
}
export function programsHref(
  query: ProgramQuery,
  override: Partial<ProgramQuery> = {},
) {
  const value = { ...query, ...override };
  const params = new URLSearchParams();
  if (value.q) params.set("q", value.q);
  if (value.level !== "all") params.set("level", value.level);
  return `/programs${params.size ? `?${params}` : ""}`;
}
export function filterPrograms(
  programs: ProgramDetails[],
  query: ProgramQuery,
) {
  const terms = query.q.toLocaleLowerCase("th-TH").split(/\s+/).filter(Boolean);
  return programs.filter(
    (p) =>
      (query.level === "all" || p.level === query.level) &&
      terms.every((term) =>
        `${p.name} ${p.year}`.toLocaleLowerCase("th-TH").includes(term),
      ),
  );
}
