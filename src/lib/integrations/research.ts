import "server-only";
import { positiveInteger } from "./response";
import { publicNews } from "./public-news";
import { researchPortal } from "@/config/site";
import { readLimitedText } from "./response";
import {
  parseResearchQuery,
  researchSearchParams,
} from "@/features/research/query";
import { parsePublicResearchHtml } from "@/features/research/public-html";
import type {
  ContentResult,
  NewsItem,
  ResearchPage,
  ResearchQuery,
} from "@/types/content";
// Editorial research news is kept separate from public publication metadata.
export async function getResearchNews(): Promise<ContentResult<NewsItem>> {
  return (await publicNews({category:7,page:1,q:""},24)).news;
}
export async function getResearchPage(
  input: Partial<ResearchQuery> = {},
): Promise<ResearchPage> {
  const query = parseResearchQuery({
    q: input.q,
    year: input.year,
    index: input.index,
    page: String(input.page ?? 1),
  });
  const url = new URL("/research", researchPortal);
  url.search = researchSearchParams(query).toString();
  const unavailable: ResearchPage = {
    state: "unavailable",
    items: [],
    source: url.href,
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถโหลดผลงานจากพอร์ทัลคณะได้ กรุณาสืบค้นจากเว็บไซต์ต้นทาง",
    filters: { years: [], indexes: [] },
    page: query.page,
    pages: [],
    outOfRange: false,
  };
  if (process.env.RESEARCH_ENABLED === "false") return unavailable;
  try {
    const response = await fetch(url, {
      method: "GET",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(
        positiveInteger(process.env.RESEARCH_TIMEOUT_MS, 10000, 15000),
      ),
      next: {
        revalidate: positiveInteger(
          process.env.CONTENT_REVALIDATE_SECONDS,
          900,
          86400,
        ),
        tags: ["public-research"],
      },
    });
    if (
      !response.ok ||
      response.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase() !== "text/html"
    )
      return unavailable;
    const parsed = parsePublicResearchHtml(
      await readLimitedText(response, 2_000_000),
      query,
    );
    return {
      ...unavailable,
      ...parsed,
      state: "cached",
      checkedAt: new Date().toISOString(),
      message: "ข้อมูลสาธารณะจากพอร์ทัลคณะ อาจเป็นแคชตามรอบอัปเดต",
    };
  } catch {
    return unavailable;
  }
}
