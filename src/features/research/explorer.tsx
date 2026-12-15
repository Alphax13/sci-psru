import { T, SearchInput } from "@/components/language";
import Link from "next/link";
import {
  Search,
  FileText,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Info,
  SearchX,
  CloudOff,
  RotateCcw,
  Link2,
} from "lucide-react";
import { researchHref } from "./query";
import { researchPortal } from "@/config/site";
import type {
  ResearchPage,
  ResearchQuery,
  ContentResult,
  NewsItem,
} from "@/types/content";
export function ResearchSearch({
  query,
  result,
  action = "/research",
}: {
  query: ResearchQuery;
  result: ResearchPage;
  action?: string;
}) {
  return (
    <form
      method="get"
      action={action}
      role="search"
      aria-label="ค้นหาผลงานวิจัยจากพอร์ทัลคณะ"
      className="research-search-panel"
    >
      <h2>
        <Search size={23} aria-hidden="true" />
        <T text="ค้นหาผลงาน" />
      </h2>
      <div className="research-fields">
        <label className="research-query-field">
          <T text="ชื่อผลงาน หรือวารสาร" />
          <SearchInput
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="ชื่อผลงาน หรือวารสาร"
            maxLength={120}
          />
        </label>
        <label>
          <T text="ปีเผยแพร่ (ค.ศ.)" />
          <select name="year" defaultValue={query.year}>
            <option value="">
              <T text="ทุกปี" />
            </option>
            {query.year &&
              !result.filters.years.includes(Number(query.year)) && (
                <option value={query.year}>
                  {query.year} <T text="(ปีที่ระบุใน URL)" />
                </option>
              )}
            {result.filters.years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
        <label>
          <T text="ฐานข้อมูล/ประเภท" />
          <select name="index" defaultValue={query.index}>
            <option value="">
              <T text="ทุกฐานข้อมูล/ประเภท" />
            </option>
            {result.filters.indexes.map((index) => (
              <option key={index.value} value={index.value}>
                {index.label}
              </option>
            ))}
          </select>
        </label>
        <button className="button" type="submit">
          <T text="ค้นหา" />
          <Search size={18} aria-hidden="true" />
        </button>
        <Link
          href="/research"
          prefetch={false}
          className="research-reset"
          aria-label="ล้างเงื่อนไขการค้นหา"
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>
            <T text="ล้างเงื่อนไข" />
          </span>
        </Link>
      </div>
    </form>
  );
}
export function ResearchResults({
  query,
  result,
}: {
  query: ResearchQuery;
  result: ResearchPage;
}) {
  const unavailable = result.state === "unavailable";
  return (
    <section
      className="research-results"
      aria-labelledby="research-results-title"
    >
      <h2 id="research-results-title">
        <T text="ผลงานจากพอร์ทัลคณะ" />
      </h2>
      {query.q && (
        <p className="research-query-note">
          <T text="คำค้น:" /> <strong>“{query.q}”</strong>
        </p>
      )}
      {result.items.length ? (
        <div className="publication-grid">
          {result.items.map((item) => (
            <article
              className="publication-card"
              key={item.id}
              data-research-id={item.id}
            >
              <div className="publication-card-top">
                <span className="publication-icon">
                  <FileText size={28} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <div>
                  <p>
                    <T text="ปีเผยแพร่:" /> {item.year ?? "ไม่ระบุ"}
                  </p>
                  {item.indexLabel && (
                    <span className="publication-index">{item.indexLabel}</span>
                  )}
                </div>
              </div>
              <h3>
                <a href={item.url}>{item.title}</a>
              </h3>
              {item.journal && (
                <p className="publication-journal">
                  <T text="แหล่งเผยแพร่ / เอกสารอ้างอิง:" /> {item.journal}
                </p>
              )}
              <a
                className="text-link"
                href={item.url}
                aria-label={`อ่านรายละเอียดต้นทาง ${item.title}`}
              >
                <T text="อ่านรายละเอียดต้นทาง" />
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      ) : (
        <div className="research-empty" role="status">
          {unavailable ? (
            <CloudOff size={42} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <SearchX size={42} strokeWidth={1.5} aria-hidden="true" />
          )}
          <h3>
            {unavailable
              ? "ขณะนี้ไม่สามารถโหลดผลงานได้"
              : result.outOfRange
                ? "ไม่มีผลงานในหน้าที่เลือก"
                : "ไม่พบผลงานที่ตรงกับเงื่อนไข"}
          </h3>
          <p>
            {unavailable
              ? result.message
              : "ลองเปลี่ยนคำค้น ปีเผยแพร่ หรือฐานข้อมูล/ประเภท แล้วสืบค้นอีกครั้ง"}
          </p>
          <div className="research-empty-actions">
            {!unavailable && (
              <Link
                className="button button-secondary"
                href={
                  result.outOfRange
                    ? researchHref(query, { page: 1 })
                    : "/research"
                }
                prefetch={false}
              >
                {result.outOfRange ? "กลับหน้าผลลัพธ์แรก" : "ล้างเงื่อนไข"}
              </Link>
            )}
            <a className="text-link" href={result.source}>
              <T text="สืบค้นจากพอร์ทัลต้นทาง" />
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
      <ResearchPagination query={query} result={result} />
      <aside className="research-source">
        <Info size={21} aria-hidden="true" />
        <div>
          <h3>
            <T text="ที่มาข้อมูลและการอัปเดต" />
          </h3>
          <p>
            <T text="แสดงเฉพาะข้อมูลการเผยแพร่จากหน้าสาธารณะของพอร์ทัลคณะ ข้อมูลอาจเป็นแคชตามรอบอัปเดต อ่านรายละเอียดและเอกสารที่เว็บไซต์ต้นทาง" />
          </p>
          {result.checkedAt && (
            <p>
              <T text="ตรวจข้อมูล" />{" "}
              <time dateTime={result.checkedAt}>
                {new Intl.DateTimeFormat("th-TH", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Bangkok",
                }).format(new Date(result.checkedAt))}
              </time>{" "}
              <T text="(เวลาไทย)" />
            </p>
          )}
          <a href={result.source}>
            <T text="ดูผลสืบค้นจากแหล่งข้อมูลต้นทาง" />
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </aside>
    </section>
  );
}
function ResearchPagination({
  query,
  result,
}: {
  query: ResearchQuery;
  result: ResearchPage;
}) {
  if (
    result.state === "unavailable" ||
    result.outOfRange ||
    !result.pages.length ||
    !result.items.length
  )
    return null;
  return (
    <nav className="research-pagination" aria-label="แบ่งหน้าผลงานวิจัย">
      {result.pages.includes(query.page - 1) && (
        <Link
          href={researchHref(query, { page: query.page - 1 })}
          prefetch={false}
          rel="prev"
          aria-label="หน้าผลงานก่อนหน้า"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>
            <T text="ก่อนหน้า" />
          </span>
        </Link>
      )}
      {result.pages.map((page) => (
        <Link
          href={researchHref(query, { page })}
          key={page}
          prefetch={false}
          aria-current={page === query.page ? "page" : undefined}
          aria-label={`ไปหน้าผลงานที่ ${page}`}
        >
          {page}
        </Link>
      ))}
      {result.pages.includes(query.page + 1) && (
        <Link
          href={researchHref(query, { page: query.page + 1 })}
          prefetch={false}
          rel="next"
          aria-label="หน้าผลงานถัดไป"
        >
          <span>
            <T text="ถัดไป" />
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
export function ResearchResources() {
  return (
    <aside className="research-resources">
      <h2>
        <Link2 size={22} aria-hidden="true" />
        <T text="แหล่งข้อมูลด้านวิจัยและนวัตกรรม" />
      </h2>
      <div>
        <a href={`${researchPortal}/research`}>
          <T text="พอร์ทัลวิจัยของคณะ" />
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <a href="https://research.psru.ac.th/">
          <T text="สถาบันวิจัยและพัฒนา" />
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
export function ResearchNews({ result }: { result: ContentResult<NewsItem> }) {
  return (
    <section className="research-news" aria-labelledby="research-news-title">
      <div className="research-news-heading">
        <h2 id="research-news-title">
          <T text="ข่าววิจัยจากคณะ" />
        </h2>
        <Link className="text-link" href="/news?category=7">
          <T text="ดูข่าววิจัยทั้งหมด" />
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <p>
        <T text="ข่าวและประกาศจากหมวดข่าววิจัยบนเว็บไซต์คณะ" />
      </p>
      {result.items.length ? (
        <ul>
          {result.items.map((item) => (
            <li key={item.id}>
              <FileText size={19} aria-hidden="true" />
              <a href={item.url}>
                {item.title}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="research-news-empty" role="status">
          {result.state === "unavailable"
            ? "ขณะนี้ไม่สามารถโหลดข่าววิจัยจากคณะได้"
            : "ยังไม่มีข่าววิจัยเผยแพร่ในขณะนี้"}{" "}
          ·{" "}
          <Link href="/news?category=7">
            <T text="ดูข่าววิจัยทั้งหมด" />
          </Link>
        </p>
      )}
    </section>
  );
}
