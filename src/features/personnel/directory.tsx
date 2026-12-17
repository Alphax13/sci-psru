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
  Landmark,
  GraduationCap,
  BookOpen,
  BriefcaseBusiness,
  Users,
} from "lucide-react";
import type { getPersonnel } from "@/lib/integrations/personnel";
import { personnelSources } from "@/config/personnel-sources";
import "@/app/personnel/personnel.css";
const groupIcons = {
  executive: Landmark,
  chairs: GraduationCap,
  academic: BookOpen,
  support: BriefcaseBusiness,
  all: Users,
};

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
          {[...personnelSources, { id: "all" as const, label: "ทุกหมวด" }].map(
            (source) => {
              const Icon = groupIcons[source.id];
              return (
                <Link
                  key={source.id}
                  href={tabUrl(source.id)}
                  aria-current={group === source.id ? "page" : undefined}
                >
                  <Icon size={19} aria-hidden="true" />
                  <T
                    text={
                      source.id === "chairs"
                        ? "ประธานหลักสูตรสาขาวิชา"
                        : source.label
                    }
                  />
                </Link>
              );
            },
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
            <SearchInput
              aria-label="ชื่อ ตำแหน่ง สาขาวิชา หรืออีเมล"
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
          const sections = new Map<string, typeof records>();
          for (const person of records) {
            const name =
              source.id === "academic"
                ? person.details[0] || "ไม่ระบุสาขาวิชา"
                : person.section || source.label;
            if (!sections.has(name)) sections.set(name, []);
            sections.get(name)!.push(person);
          }
          const parts = [...sections.entries()];
          return (
            <section
              key={source.id}
              className={`personnel-group personnel-group-${source.id}`}
              aria-labelledby={`group-${source.id}`}
            >
              <div className="personnel-section-heading">
                <h2 id={`group-${source.id}`}>
                  <T text={source.id==="chairs"?"ประธานหลักสูตรสาขาวิชา":source.label} />
                </h2>
                <a className="text-link" href={source.source}>
                  <T text="ดูหน้าต้นทาง" />
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
              {parts.length > 1 && (
                <nav
                  className="directory-index"
                  aria-label={"ไปยังหัวข้อใน" + source.label}
                >
                  {parts.map(([name, list]) => (
                    <a key={name} href={"#unit-" + list[0].id}>
                      {name.replace(/^ประธานหลักสูตรสาขาวิชา \((.+)\)$/, "$1")}
                    </a>
                  ))}
                </nav>
              )}
              {parts.map(([name, list]) => (
                <div
                  key={name}
                  className="directory-unit"
                  id={"unit-" + list[0].id}
                >
                  <h3>
                    {name}
                    <span>{list.length} รายการ</span>
                  </h3>
                  <div className="personnel-grid">
                    {list.map((person) => (
                      <article
                        key={person.id}
                        className={
                          "personnel-card" +
                          (person.group === "executive" &&
                          person.details[0] === "คณบดี"
                            ? " dean-card"
                            : "")
                        }
                        data-personnel-id={person.id}
                      >
                        <div className="personnel-photo">
                          {person.image ? (
                            <Image
                              src={person.image}
                              unoptimized={person.image.startsWith(
                                "/personnel/photo/",
                              )}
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
                          <h4>{person.name}</h4>
                          {person.details.map((detail, index) => {
                            const role = detail.match(
                              /^(ตำแหน่ง|ระดับ)\s*[:：]\s*(.+)$/,
                            );
                            return (
                              <p className="personnel-detail" key={index}>
                                {role ? (
                                  <>
                                    <strong>{role[1]}</strong> {role[2]}
                                  </>
                                ) : (
                                  detail
                                )}
                              </p>
                            );
                          })}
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
                </div>
              ))}
            </section>
          );
        })}

      </div>
    </main>
  );
}
