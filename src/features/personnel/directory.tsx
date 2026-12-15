"use client";
import { T, SearchInput } from "@/components/language";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronRight,
  Search,
  UserRound,
  Mail,
} from "lucide-react";
import type { getPersonnel } from "@/lib/integrations/personnel";
import { personnelSources } from "@/config/personnel-sources";
import "@/app/personnel/personnel.css";

export function PersonnelDirectory({
  result,
}: {
  result: ReturnType<typeof getPersonnel>;
}) {
  const search = useSearchParams();
  const params = Object.fromEntries(search);
  const query =
    typeof params.q === "string"
      ? params.q
          .normalize("NFC")
          .replace(/[\u0000-\u001f\u007f]/g, "")
          .trim()
          .slice(0, 120)
      : "";
  const group =
    typeof params.group === "string" &&
    ["all", ...personnelSources.map((source) => source.id)].includes(
      params.group,
    )
      ? params.group
      : "executive";
  const items = result.items.filter(
    (item) =>
      (group === "all" || item.group === group) &&
      [item.name, item.section, ...item.details, item.email]
        .filter(Boolean)
        .join(" ")
        .normalize("NFC")
        .toLocaleLowerCase("th")
        .includes(query.toLocaleLowerCase("th")),
  );
  const activeGroups = result.groups.filter(
    (source) => group === "all" || source.id === group,
  );
  function tabUrl(id: string) {
    const search = new URLSearchParams({ group: id });
    if (query) search.set("q", query);
    return `/personnel?${search}`;
  }
  const date = result.checkedAt
    ? new Intl.DateTimeFormat("th-TH", {
        dateStyle: "long",
        timeZone: "Asia/Bangkok",
      }).format(new Date(result.checkedAt))
    : null;
  return (
    <main id="main" tabIndex={-1} className="personnel-page">
      <div className="personnel-intro">
        <div className="container">
          <nav className="personnel-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
            <Link href="/">
              <T text="หน้าแรก" />
            </Link>
            <ChevronRight size={15} aria-hidden="true" />
            <span aria-current="page">
              <T text="บุคลากร" />
            </span>
          </nav>
          <h1>
            <T text="บุคลากรของคณะ" />
          </h1>
          <p>
            <T text="คณะผู้บริหาร คณาจารย์ และทีมงานสายสนับสนุน" />
            <br />
            <T text="คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม" />
          </p>
        </div>
      </div>
      <div className="container personnel-content">
        <nav className="personnel-tabs" aria-label="หมวดบุคลากร">
          {[{ id: "all", label: "ทุกหมวด" }, ...personnelSources].map(
            (source) => (
              <Link
                key={source.id}
                href={tabUrl(source.id)}
                aria-current={group === source.id ? "page" : undefined}
              >
                <T text={source.label} />
              </Link>
            ),
          )}
        </nav>
        <form
          action="/personnel"
          className="personnel-search"
          role="search"
          aria-label="ค้นหาบุคลากร"
        >
          <input type="hidden" name="group" value={group} />
          <label className="search-field">
            <Search size={20} aria-hidden="true" />
            <span className="sr-only">
              <T text="ชื่อ ตำแหน่ง สาขาวิชา หรืออีเมล" />
            </span>
            <SearchInput
              type="search"
              name="q"
              defaultValue={query}
              key={`${group}-${query}`}
              maxLength={120}
              placeholder="ค้นหาชื่อ ตำแหน่ง สาขาวิชา หรืออีเมล"
            />
          </label>
          <button className="button" type="submit">
            <T text="ค้นหา" />
          </button>
          {query && (
            <Link href={tabUrl(group).split("&q=")[0]} className="text-link">
              <T text="ล้างคำค้น" />
            </Link>
          )}
        </form>
        <p className="personnel-freshness">
          {result.message}
          {date && (
            <>
              {" "}
              <T text="· ดึงข้อมูลเมื่อ" />{" "}
              <time dateTime={result.checkedAt!}>{date}</time>
            </>
          )}
        </p>
        <p className="personnel-count" role="status">
          <T text="พบ" /> {items.length} <T text="รายการในหมวดที่เลือก" />
          {query && (
            <>
              {" "}
              <T text="สำหรับ “" />
              {query}”
            </>
          )}{" "}
          <T text="· บุคคลเดียวอาจปรากฏในหลายหมวด" />
        </p>
        {!items.length && (
          <div className="empty-state">
            <UserRound aria-hidden="true" />
            <h2>
              {result.state === "unavailable"
                ? "ข้อมูลบุคลากรไม่พร้อมแสดง"
                : "ไม่พบบุคลากรที่ตรงกับเงื่อนไข"}
            </h2>
            <p>
              <T text="เลือกหมวดอื่นหรือลองค้นหาด้วยชื่อและสาขาวิชา" />
            </p>
            <Link className="text-link" href="/personnel?group=all">
              <T text="ดูรายชื่อทุกหมวด" />
            </Link>
          </div>
        )}
        {activeGroups.map((source) => {
          const records = items.filter((item) => item.group === source.id);
          if (!records.length) return null;
          return (
            <section
              key={source.id}
              className={`personnel-group personnel-group-${source.id}`}
              aria-labelledby={`group-${source.id}`}
            >
              <div className="personnel-section-heading">
                <h2 id={`group-${source.id}`}>
                  <T text={source.label} />
                </h2>
                <a className="text-link" href={source.source}>
                  <T text="ดูหน้าต้นทาง" />
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
              <div className="personnel-grid">
                {records.map((person) => (
                  <article
                    key={person.id}
                    className="personnel-card"
                    data-personnel-id={person.id}
                  >
                    <div className="personnel-photo">
                      {person.image ? (
                        <Image
                          src={person.image}
                          unoptimized={person.image.startsWith("/personnel/photo/")}
                          alt={`ภาพ${person.name}`}
                          width={360}
                          height={480}
                          sizes="(max-width: 479px) 90vw, (max-width: 1023px) 42vw, 280px"
                        />
                      ) : (
                        <UserRound size={48} aria-hidden="true" />
                      )}
                    </div>
                    <div className="personnel-card-body">
                      {person.section && (
                        <p className="personnel-section-label">
                          {person.section}
                        </p>
                      )}
                      <h3>{person.name}</h3>
                      {person.details.map((detail, index) => (
                        <p className="personnel-detail" key={index}>
                          {detail}
                        </p>
                      ))}
                      <div className="personnel-email">
                        {person.email ? (
                          <a href={`mailto:${person.email}`}>
                            <Mail size={16} aria-hidden="true" />
                            <span>{person.email}</span>
                          </a>
                        ) : (
                          <span>
                            <T text="ต้นทางไม่ได้ระบุอีเมล" />
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
        <aside className="personnel-sources" aria-label="แหล่งข้อมูลบุคลากร">
          <h2>
            <T text="แหล่งข้อมูลทางการ" />
          </h2>
          <p>
            <T text="รายชื่อตามที่ปรากฏบนเว็บไซต์คณะ ณ วันที่ดึงข้อมูล การแสดงรายชื่อไม่ใช่การยืนยันสถานะการปฏิบัติงานปัจจุบัน" />
          </p>
          <div>
            {personnelSources.map((source) => (
              <a
                key={source.id}
                className="text-link"
                href={`https://science.psru.ac.th/${source.path}/`}
              >
                <T text={source.label} />
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
          <Link className="text-link" href="/services">
            <T text="ไปยังบริการดิจิทัลสำหรับบุคลากร" />
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </main>
  );
}
