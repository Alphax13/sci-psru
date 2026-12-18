"use client";
import { T, SearchInput } from "@/components/language";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Download, Search, FolderOpen } from "lucide-react";
import { catalog, matches, type Original, type Change } from "./downloads";
import "./downloads.css";

export function FacultyDocuments({
  documents,
  changes,
  base = "/api/downloads",
}: {
  documents: Original[];
  changes: Change[];
  base?: string;
}) {
  const params = useSearchParams();
  const q = (params.get("q") || "").slice(0, 120);
  const category = params.get("category") || "";
  const all = catalog(documents, changes, base).filter((r) => r.published);
  const categories = [...new Set(all.map((r) => r.category))];
  const rows = all.filter((row) => matches(row, q, category));
  return (
    <>
      <form action="/downloads" method="get" className="faculty-search" key={q}>
        <label htmlFor="document-search">
          <T text="ค้นหาเอกสาร" />
        </label>
        <div>
          <Search size={18} aria-hidden="true" />
          <SearchInput
            id="document-search"
            name="q"
            defaultValue={q}
            maxLength={120}
            placeholder="ชื่อเอกสาร กลุ่มงาน หรืองาน"
          />
          {category && <input type="hidden" name="category" value={category} />}
          <button className="button" type="submit">
            <T text="ค้นหา" />
          </button>
        </div>
      </form>
      <nav className="dl-tabs" aria-label="หมวดหมู่เอกสาร">
        {["", ...categories].map((c) => (
          <Link
            key={c}
            href={{
              pathname: "/downloads",
              query: { ...(q ? { q } : {}), ...(c ? { category: c } : {}) },
            }}
            scroll={false}
            aria-current={category === c ? "page" : undefined}
          >
            {c || "ทั้งหมด"}{" "}
            <span>{all.filter((row) => matches(row, q, c)).length}</span>
          </Link>
        ))}
      </nav>
      <div className="faculty-result-count">
        <p role={rows.length ? "status" : undefined}>
          <T text="พบ" /> {rows.length} <T text="รายการ" />
        </p>
        {(q || category) && (
          <Link href="/downloads" scroll={false}>
            {category ? "ล้างตัวกรอง" : "ล้างคำค้น"}
          </Link>
        )}
      </div>
      {categories.map((c) => {
        const files = rows.filter((row) => row.category === c);
        return files.length ? (
          <section key={c} className="document-list">
            <h2 className="dl-title">
              <FolderOpen size={21} aria-hidden />
              {c} ({files.length})
            </h2>
            {files.map((doc) => (
              <article className="document-item" key={doc.code}>
                <div>
                  {doc.group && doc.group !== c && <p>{doc.group}</p>}
                  <h3>{doc.title}</h3>
                </div>
                {doc.url ? (
                  <a
                    href={doc.url}
                    download
                    className="text-link"
                    aria-label={`ดาวน์โหลด ${doc.title} ${doc.ext}`}
                  >
                    <Download size={18} aria-hidden />
                    <T text="ดาวน์โหลด" />{" "}
                    <span className="document-extension">
                      {doc.ext.toUpperCase()}{" "}
                      {doc.size > 0 && Math.ceil(doc.size / 1024) + " KB"}
                    </span>
                  </a>
                ) : (
                  <span>
                    <T text="ไฟล์ต้นทางไม่พร้อมใช้งาน" />
                  </span>
                )}
              </article>
            ))}
          </section>
        ) : null;
      })}
      {!rows.length && <p role="status" className="empty-state">ไม่พบเอกสารที่ตรงกับตัวกรอง</p>}
    </>
  );
}
