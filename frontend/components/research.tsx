"use client";
import { T } from "@/components/language";
import Link from "next/link";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { parseResearchQuery } from "@/features/research/query";
import { useSite, useApi } from "@php/lib/api";
import { useSearchParams } from "next/navigation";
import type {
  ResearchPage as ResearchResponse,
  ContentResult,
  NewsItem,
} from "@/types/content";
import {
  ResearchSearch,
  ResearchResults,
  ResearchResources,
  ResearchNews,
} from "@/features/research/explorer";
import { researchPortal } from "@/config/site";
export default function ResearchPage() {
  const query = parseResearchQuery(Object.fromEntries(useSearchParams()));
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query))
    if (value) params.set(key, String(value));
  const { data: result } = useApi<ResearchResponse>("/research?" + params, {
    state: "unavailable",
    items: [],
    source: researchPortal,
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถโหลดผลงานจากพอร์ทัลคณะได้ กรุณาสืบค้นจากเว็บไซต์ต้นทาง",
    filters: { years: [], indexes: [] },
    page: query.page,
    pages: [],
    outOfRange: false,
  });
  const news = useSite().researchNews as ContentResult<NewsItem>;
  const staticExport = false;
  return (
    <main id="main" className="container research-page" tabIndex={-1}>
      <nav className="research-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">
          <T text="วิจัยและนวัตกรรม" />
        </span>
      </nav>
      <header className="research-page-heading">
        <div>
          <div className="section-label">RESEARCH & INNOVATION</div>
          <h1>
            <T text="วิจัยและนวัตกรรม" />
          </h1>
          <p>
            <T text="สืบค้นผลงานจากพอร์ทัลสาธารณะของคณะ" />
          </p>
        </div>
        <a
          className="button button-secondary"
          href={`${researchPortal}/research`}
        >
          <T text="เปิดพอร์ทัลต้นทาง" />
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </header>
      <ResearchSearch
        key={JSON.stringify(query)}
        action={staticExport ? `${researchPortal}/research` : undefined}
        query={query}
        result={result}
      />
      {staticExport && (
        <p className="research-query-note">
          <T text="ผลงานด้านล่างเป็นสำเนา ณ เวลาสร้างเว็บไซต์ การค้นหาและข้อมูลล่าสุดเปิดที่พอร์ทัลคณะ" />
        </p>
      )}
      <ResearchResults
        query={query}
        result={
          staticExport
            ? { ...result, pages: [], message: "สำเนาผลงาน ณ เวลาสร้างเว็บไซต์" }
            : result
        }
      />
      <ResearchResources />
      <ResearchNews result={news} />
    </main>
  );
}
