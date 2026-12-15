import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Newspaper,
  SearchX,
  RefreshCw,
  CloudOff,
  Info,
} from "lucide-react";
import { newsHref, paginationWindow } from "./query";
import type {
  ContentResult,
  NewsCategory,
  NewsItem,
  NewsPage,
  NewsQuery,
} from "@/types/content";

const dateFormat = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});
export function NewsSearch({ query }: { query: NewsQuery }) {
  return (
    <form
      action="/news"
      method="get"
      className="archive-search"
      role="search"
      aria-label="ค้นหาข่าวจากเว็บไซต์คณะ"
    >
      <label htmlFor="news-search">ค้นหาข่าว</label>
      <div className="archive-search-input">
        <Search size={20} aria-hidden="true" />
        <input
          id="news-search"
          type="search"
          name="q"
          defaultValue={query.q}
          placeholder="ค้นหาจากคำสำคัญ"
          maxLength={120}
        />
      </div>
      {query.category !== null && (
        <input type="hidden" name="category" value={query.category} />
      )}
      <button type="submit" className="button">
        ค้นหา
        <Search size={18} aria-hidden="true" />
      </button>
    </form>
  );
}
export function NewsCategories({
  query,
  result,
}: {
  query: NewsQuery;
  result: ContentResult<NewsCategory>;
}) {
  return (
    <>
      <nav className="archive-categories" aria-label="หมวดหมู่ข่าว">
        <Link
          href={newsHref(query, { category: null, page: 1 })}
          prefetch={false}
          aria-current={query.category === null ? "true" : undefined}
        >
          ทั้งหมด
        </Link>
        {result.items.map((c) => (
          <Link
            key={c.id}
            href={newsHref(query, { category: c.id, page: 1 })}
            prefetch={false}
            aria-current={query.category === c.id ? "true" : undefined}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      {result.state === "unavailable" && (
        <p className="archive-warning" role="status">
          <Info size={18} aria-hidden="true" />
          {result.message}
        </p>
      )}
    </>
  );
}
function ArchiveCard({
  item,
  priority,
  selectedCategory,
}: {
  item: NewsItem;
  priority: boolean;
  selectedCategory: number | null;
}) {
  const category =
    item.categories.find((c) => c.id === selectedCategory) ||
    item.categories[0];
  return (
    <article className="archive-card" data-news-id={item.id}>
      <a
        className="archive-image"
        href={item.url}
        tabIndex={-1}
        aria-hidden="true"
      >
        {item.image ? (
          <Image
            src={item.image.url}
            alt={item.image.alt}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
            priority={priority}
            className="object-contain"
          />
        ) : (
          <Newspaper size={44} strokeWidth={1.4} aria-hidden="true" />
        )}
      </a>
      <div className="archive-card-body">
        <div className="archive-card-meta">
          <span>{category?.name || "ข่าวสาร"}</span>
          <time dateTime={item.date}>
            {dateFormat.format(new Date(item.date))}
          </time>
        </div>
        <h2>
          <a href={item.url}>{item.title}</a>
        </h2>
        {item.excerpt && <p className="archive-excerpt">{item.excerpt}</p>}
        <a
          href={item.url}
          className="text-link"
          aria-label={`อ่านข่าวต้นฉบับ ${item.title}`}
        >
          อ่านข่าวต้นฉบับ
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
function RetryForm({ query }: { query: NewsQuery }) {
  return (
    <form action="/news" method="get">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.category !== null && (
        <input type="hidden" name="category" value={query.category} />
      )}
      {query.page > 1 && <input type="hidden" name="page" value={query.page} />}
      <button type="submit" className="button button-secondary">
        <RefreshCw size={17} aria-hidden="true" />
        ลองโหลดอีกครั้ง
      </button>
    </form>
  );
}
export function ArchiveResults({
  result,
  query,
}: {
  result: NewsPage;
  query: NewsQuery;
}) {
  const unavailable = result.state === "unavailable";
  const hasFilters = Boolean(query.q || query.category !== null);
  return (
    <section
      id="news-results"
      className="archive-results"
      aria-labelledby="results-title"
    >
      <div className="archive-result-heading">
        <h2 id="results-title">
          {unavailable || result.outOfRange
            ? "ผลการค้นหา"
            : result.pagination.totalItems === null
              ? "ข่าวจากเว็บไซต์คณะ"
              : `พบ ${result.pagination.totalItems.toLocaleString("th-TH")} ข่าว`}
        </h2>
        {hasFilters && (
          <Link href="/news" className="text-link" prefetch={false}>
            ล้างเงื่อนไข
            <RefreshCw size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      {query.q && (
        <p className="archive-query">
          คำค้น: <strong>“{query.q}”</strong>
        </p>
      )}
      {result.items.length ? (
        <div className="archive-grid">
          {result.items.map((item, i) => (
            <ArchiveCard
              item={item}
              priority={i < 3}
              selectedCategory={query.category}
              key={item.id}
            />
          ))}
        </div>
      ) : (
        <div className="archive-empty" role="status">
          {unavailable ? (
            <CloudOff size={42} strokeWidth={1.4} aria-hidden="true" />
          ) : (
            <SearchX size={42} strokeWidth={1.4} aria-hidden="true" />
          )}
          <h3>
            {unavailable
              ? "ขณะนี้ไม่สามารถโหลดข่าวได้"
              : result.outOfRange
                ? "ไม่พบหน้าข่าวที่เลือก"
                : "ไม่พบข่าวที่ตรงกับเงื่อนไข"}
          </h3>
          <p>
            {unavailable
              ? result.message
              : result.outOfRange
                ? "เลขหน้าที่เลือกเกินจำนวนหน้าที่มีอยู่ กรุณากลับไปหน้าแรกของผลลัพธ์"
                : "ลองเปลี่ยนคำค้น เลือกหมวดหมู่อื่น หรือล้างเงื่อนไขเพื่อดูข่าวทั้งหมด"}
          </p>
          <div className="archive-empty-actions">
            {unavailable ? (
              <RetryForm query={query} />
            ) : (
              <Link
                className="button button-secondary"
                href={
                  result.outOfRange ? newsHref(query, { page: 1 }) : "/news"
                }
                prefetch={false}
              >
                {result.outOfRange ? "กลับหน้าผลลัพธ์แรก" : "ล้างเงื่อนไข"}
              </Link>
            )}
            <a
              className="text-link"
              href="https://science.psru.ac.th/category/news/"
            >
              ดูข่าวจากเว็บไซต์คณะ
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
      <ArchivePagination result={result} query={query} />
      <aside className="archive-source">
        <Info size={20} aria-hidden="true" />
        <div>
          <p>
            ข้อมูลจากเว็บไซต์คณะ อาจเป็นข้อมูลแคชตามรอบอัปเดต
            บทความและเอกสารแนบเปิดบนเว็บไซต์ต้นฉบับ
          </p>
          <a href="https://science.psru.ac.th/category/news/">
            อ่านข่าวจากเว็บไซต์คณะ
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </aside>
    </section>
  );
}
function ArchivePagination({
  result,
  query,
}: {
  result: NewsPage;
  query: NewsQuery;
}) {
  const { page, totalPages } = result.pagination;
  if (
    result.state === "unavailable" ||
    result.outOfRange ||
    totalPages === null ||
    totalPages <= 1
  )
    return null;
  const pages = paginationWindow(page, totalPages);
  return (
    <nav className="archive-pagination" aria-label="แบ่งหน้าข่าว">
      {page > 1 && (
        <Link
          className="page-direction"
          href={newsHref(query, { page: page - 1 })}
          prefetch={false}
          rel="prev"
          aria-label="หน้าก่อนหน้า"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>ก่อนหน้า</span>
        </Link>
      )}
      {pages[0] > 1 && (
        <>
          <Link
            href={newsHref(query, { page: 1 })}
            prefetch={false}
            aria-label="ไปหน้าที่ 1"
          >
            1
          </Link>
          {pages[0] > 2 && (
            <span className="page-ellipsis" aria-hidden="true">
              …
            </span>
          )}
        </>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={newsHref(query, { page: p })}
          prefetch={false}
          aria-label={`ไปหน้าที่ ${p}`}
          aria-current={page === p ? "page" : undefined}
        >
          {p}
        </Link>
      ))}
      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && (
            <span className="page-ellipsis" aria-hidden="true">
              …
            </span>
          )}
          <Link
            href={newsHref(query, { page: totalPages })}
            prefetch={false}
            aria-label={`ไปหน้าที่ ${totalPages}`}
          >
            {totalPages}
          </Link>
        </>
      )}
      {page < totalPages && (
        <Link
          className="page-direction"
          href={newsHref(query, { page: page + 1 })}
          prefetch={false}
          rel="next"
          aria-label="หน้าถัดไป"
        >
          <span>ถัดไป</span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
      <p>
        หน้า {page} จาก {totalPages}
      </p>
    </nav>
  );
}
