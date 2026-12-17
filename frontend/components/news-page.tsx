"use client";
import { T, useLanguage } from "@/components/language";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useApi, useSite } from "@php/lib/api";
import { useSearchParams } from "next/navigation";
import type {
  NewsPage as NewsResponse,
  ContentResult,
  NewsCategory,
} from "@/types/content";
import { parseNewsQuery } from "@/features/news/query";
import {
  NewsSearch,
  NewsCategories,
  ArchiveResults,
} from "@/features/news/archive";
export default function NewsPage() {
  const language = useLanguage();
  const query = parseNewsQuery(Object.fromEntries(useSearchParams()));
  const site = useSite();
  const {
    data: news,
    error,
    loading,
  } = useApi<NewsResponse>(
    "/news?" +
      new URLSearchParams({
        q: query.q,
        page: String(query.page),
        ...(query.category ? { category: String(query.category) } : {}),
      }),
    site.news as NewsResponse,
  );
  const categories = site.categories as ContentResult<NewsCategory>;
  const selected =
    query.category !== null
      ? categories.items.find((c) => c.id === query.category)
      : undefined;
  return (
    <main id="main" tabIndex={-1} className="news-archive container">
      <nav className="archive-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">
          <T text="ข่าวสาร" />
        </span>
      </nav>
      <header className="archive-header">
        <div className="section-label">NEWS & EVENTS</div>
        <h1>
          <T text="ข่าวสารและกิจกรรม" />
        </h1>
        <p>
          <T text="ติดตามข่าว ประกาศ และความเคลื่อนไหวจากคณะ" />
        </p>
      </header>
      <NewsSearch query={query} />
      <NewsCategories query={query} result={categories} />
      {query.category !== null && (
        <p className="archive-selected">
          <T text="หมวดหมู่:" />{" "}
          <strong>{selected?.name || "หมวดหมู่ที่เลือก"}</strong>
        </p>
      )}
      {loading && <p role="status">กำลังโหลดข่าว…</p>}
      {error && <p role="alert">{error}</p>}
      {!error && !loading && news.message && news.state !== "unavailable" && (
        <p role="status">
          {news.message}{" "}
        </p>
      )}
      {!loading && (
        <ArchiveResults
          result={
            error
              ? { ...news, state: "unavailable", items: [], message: error }
              : {
                  ...news,
                  items: news.items.map((item) => ({
                    ...item,
                    ...item.versions?.[language],
                  })),
                }
          }
          query={query}
        />
      )}
    </main>
  );
}
