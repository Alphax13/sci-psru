"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { parseNewsQuery } from "./query";
import { fetchPublicNews } from "./browser-api";
import { NewsSearch, NewsCategories, ArchiveResults } from "./archive";
import type {
  ContentResult,
  NewsCategory,
  NewsPage,
  NewsQuery,
} from "@/types/content";

type Props = { initial: NewsPage; categories: ContentResult<NewsCategory> };
function Results({ initial, query }: { initial: NewsPage; query: NewsQuery }) {
  const [result, setResult] = useState<NewsPage | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let active = true;
    fetchPublicNews(query, window.location.origin, controller.signal)
      .then((page) => {
        if (active) setResult(page);
      })
      .catch(() => {
        if (!active) return;
        const isDefault =
          query.page === 1 && query.category === null && !query.q;
        setResult(
          isDefault && initial.items.length
            ? {
                ...initial,
                message: "โหลดข่าวล่าสุดไม่ได้ แสดงสำเนาข่าว ณ เวลาสร้างเว็บไซต์",
              }
            : {
                ...initial,
                state: "unavailable",
                items: [],
                checkedAt: null,
                outOfRange: false,
                message:
                  "ขณะนี้โหลดข่าวไม่ได้ กรุณาลองอีกครั้งหรืออ่านข่าวจาก WordPress เดิม",
                pagination: {
                  page: query.page,
                  perPage: 9,
                  totalItems: null,
                  totalPages: null,
                },
              },
        );
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, initial]);
  return result ? (
    <ArchiveResults result={result} query={query} />
  ) : (
    <p role="status">กำลังโหลดข่าวจากเว็บไซต์คณะ…</p>
  );
}
export function StaticNewsArchive({ initial, categories }: Props) {
  const params = useSearchParams();
  const query = parseNewsQuery(Object.fromEntries(params));
  const selected = categories.items.find(
    (category) => category.id === query.category,
  );
  return (
    <main id="main" tabIndex={-1} className="news-archive container">
      <nav className="archive-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">หน้าแรก</Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">ข่าวสาร</span>
      </nav>
      <header className="archive-header">
        <div className="section-label">NEWS & EVENTS</div>
        <h1>ข่าวสารและกิจกรรม</h1>
        <p>ติดตามข่าว ประกาศ และความเคลื่อนไหวจากคณะ</p>
      </header>
      <NewsSearch key={params.toString()} query={query} />
      <NewsCategories query={query} result={categories} />
      {query.category !== null && (
        <p className="archive-selected">
          หมวดหมู่: <strong>{selected?.name || "หมวดหมู่ที่เลือก"}</strong>
        </p>
      )}
      <Results key={params.toString()} query={query} initial={initial} />
      <noscript>
        <p>
          เปิด JavaScript เพื่อค้นหาและแบ่งหน้าข่าว หรือ{" "}
          <a href="https://science.psru.ac.th/category/news/">
            อ่านข่าวจาก WordPress เดิม
          </a>
        </p>
      </noscript>
    </main>
  );
}
