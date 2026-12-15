import { T, SearchInput } from "@/components/language";
import Link from "next/link";
import {
  BookOpen,
  ArrowRight,
  ArrowUpRight,
  Search,
  SearchX,
  Info,
  CalendarDays,
  Clock3,
} from "lucide-react";
import { programLevels } from "@/config/program-labels";
import { programsHref, type ProgramQuery } from "./query";
import type { ContentResult, ProgramDetails } from "@/types/content";
export function ProgramCard({ program }: { program: ProgramDetails }) {
  return (
    <article className="catalog-card" data-program-slug={program.slug}>
      <div className="catalog-card-top">
        <span className="catalog-icon">
          <BookOpen size={24} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <span className="catalog-level">
          <T text={programLevels[program.level]} />
        </span>
      </div>
      <h2>
        <Link href={`/programs/${program.slug}`}>{program.name}</Link>
      </h2>
      <p className="catalog-year">
        <CalendarDays size={16} aria-hidden="true" />
        <T text="ปีหลักสูตร พ.ศ." /> {program.year}
      </p>
      {program.overview && (
        <p className="catalog-excerpt">{program.overview}</p>
      )}
      <div className="catalog-card-bottom">
        <p>
          <Clock3 size={15} aria-hidden="true" />
          <T text="สถานะรับสมัคร: รอยืนยัน" />
        </p>
        <Link
          className="catalog-detail-link"
          href={`/programs/${program.slug}`}
        >
          <T text="ดูรายละเอียด" />
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
export function CatalogControls({
  query,
  programs,
}: {
  query: ProgramQuery;
  programs: ProgramDetails[];
}) {
  const available = [...new Set(programs.map((p) => p.level))];
  return (
    <>
      <form
        action="/programs"
        method="get"
        role="search"
        aria-label="ค้นหาหลักสูตรในฐานข้อมูล"
        className="catalog-search"
      >
        <label htmlFor="program-search">
          <T text="ค้นหาหลักสูตร" />
        </label>
        <div>
          <Search size={20} aria-hidden="true" />
          <SearchInput
            id="program-search"
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="ชื่อหลักสูตร หรือปีหลักสูตร"
            maxLength={120}
          />
        </div>
        {query.level !== "all" && (
          <input type="hidden" name="level" value={query.level} />
        )}
        <button type="submit" className="button">
          <T text="ค้นหา" />
          <Search size={17} aria-hidden="true" />
        </button>
      </form>
      <nav className="catalog-levels" aria-label="กรองระดับการศึกษา">
        <Link
          href={programsHref(query, { level: "all" })}
          aria-current={query.level === "all" ? "true" : undefined}
          prefetch={false}
        >
          <T text="ทุกระดับ" />
        </Link>
        {available.map((level) => (
          <Link
            key={level}
            href={programsHref(query, { level })}
            aria-current={query.level === level ? "true" : undefined}
            prefetch={false}
          >
            <T text={programLevels[level]} />
          </Link>
        ))}
      </nav>
    </>
  );
}
export function ProgramUnavailable() {
  return (
    <div className="catalog-empty" role="status">
      <Info size={36} aria-hidden="true" />
      <h2>
        <T text="ขณะนี้ไม่สามารถแสดงข้อมูลหลักสูตรได้" />
      </h2>
      <p>
        <T text="กรุณาอ่านข้อมูลจากฐานข้อมูลหลักสูตรคณะ และตรวจสอบประกาศรับสมัครล่าสุด" />
      </p>
      <a className="text-link" href="https://science.psru.ac.th/program/">
        <T text="ฐานข้อมูลหลักสูตรคณะ" />
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </div>
  );
}
export function CatalogResults({
  programs,
  query,
}: {
  programs: ProgramDetails[];
  query: ProgramQuery;
}) {
  return (
    <section aria-labelledby="program-results-title">
      <div className="catalog-results-heading">
        <h2 id="program-results-title">
          <T text="พบ" /> {programs.length} <T text="รายการในชุดข้อมูลอ้างอิง" />
        </h2>
        {(query.q || query.level !== "all") && (
          <Link href="/programs" className="text-link" prefetch={false}>
            <T text="ล้างเงื่อนไข" />
          </Link>
        )}
      </div>
      {query.q && (
        <p className="catalog-query">
          <T text="คำค้น:" /> <strong>“{query.q}”</strong>
        </p>
      )}
      {programs.length ? (
        <div className="catalog-grid">
          {programs.map((p) => (
            <ProgramCard key={p.id} program={p} />
          ))}
        </div>
      ) : (
        <div className="catalog-empty" role="status">
          <SearchX size={38} aria-hidden="true" />
          <h3>
            <T text="ไม่พบหลักสูตรที่ตรงกับคำค้น" />
          </h3>
          <p>
            <T text="ลองใช้ชื่อหรือปีหลักสูตรอื่น หรือเลือกดูทุกระดับการศึกษา" />
          </p>
          <Link
            href="/programs"
            className="button button-secondary"
            prefetch={false}
          >
            <T text="ดูหลักสูตรทั้งหมด" />
          </Link>
        </div>
      )}
    </section>
  );
}
export function CatalogSource({
  result,
}: {
  result: ContentResult<ProgramDetails>;
}) {
  const formatter = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "long",
    timeZone: "Asia/Bangkok",
  });
  return (
    <aside className="catalog-source">
      <Info size={20} aria-hidden="true" />
      <div>
        <p>{result.message}</p>
        {result.checkedAt && (
          <p>
            <T text="ตรวจข้อมูล" />{" "}
            <time dateTime={result.checkedAt}>
              {formatter.format(new Date(result.checkedAt))}
            </time>{" "}
            <T text="· ปีที่แสดงเป็นปีหลักสูตร ไม่ใช่กำหนดการรับสมัคร" />
          </p>
        )}
        <a href={result.source}>
          <T text="ดูแหล่งข้อมูลหลักสูตรคณะ" />
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
