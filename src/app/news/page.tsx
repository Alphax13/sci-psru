import { T } from "@/components/language";

import Link from "next/link";
import type { Metadata } from "next";
import { getPublicationConfig } from "@/config/publication";
import { ChevronRight } from "lucide-react";
import { publicNews } from "@/lib/integrations/public-news";
import { parseNewsQuery, type NewsSearchParams } from "@/features/news/query";
import {
  NewsSearch,
  NewsCategories,
  ArchiveResults,
} from "@/features/news/archive";
type Props = { searchParams: Promise<NewsSearchParams> };
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const query = parseNewsQuery(await searchParams);
  const approved = getPublicationConfig().indexable;
  return {
    title: query.q ? `ค้นหาข่าว: ${query.q}` : "ข่าวสารและกิจกรรม",
    description:
      "ติดตามข่าว ประกาศ และความเคลื่อนไหวจากคณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม ค้นหาข่าวและเลือกหมวดหมู่จากเว็บไซต์คณะ",
    robots: {
      index:
        approved && !query.q && query.category === null && query.page === 1,
      follow: approved,
    },
    ...(approved ? { alternates: { canonical: "/news" } } : {}),
  };
}
export default async function NewsPage({ searchParams }: Props) {
  const query = parseNewsQuery(await searchParams);
  const { news, categories } = await publicNews(query);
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
      {news.message && news.state !== "unavailable" && (
        <p role="status">{news.message}</p>
      )}
      <ArchiveResults result={news} query={query} />
    </main>
  );
}
