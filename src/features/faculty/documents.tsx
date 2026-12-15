"use client";
import { T, SearchInput } from "@/components/language";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, Search } from "lucide-react";
import type { getFacultyPages } from "@/lib/integrations/faculty-pages";
type Document = ReturnType<
  typeof getFacultyPages
>["pages"][number]["documents"][number];
export function FacultyDocuments({
  documents: documentsInput,
}: {
  documents: Document[];
}) {
  const search = Object.fromEntries(useSearchParams());
  const q =
    typeof search.q === "string"
      ? search.q.normalize("NFC").trim().slice(0, 120)
      : "";
  const documents = documentsInput.filter((doc) =>
    [doc.group, doc.task, doc.title]
      .join(" ")
      .toLocaleLowerCase("th")
      .includes(q.toLocaleLowerCase("th")),
  );
  return (
    <>
      <form action="/downloads" method="get" className="faculty-search">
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
          <button className="button" type="submit">
            <T text="ค้นหา" />
          </button>
        </div>
      </form>
      <div className="faculty-result-count">
        <p>
          <T text="พบ" /> {documents.length} <T text="รายการ" />
        </p>
        {q && (
          <Link href="/downloads">
            <T text="ล้างคำค้น" />
          </Link>
        )}
      </div>
      {documents.length ? (
        <div className="document-list">
          {documents.map((doc, index) => (
            <article className="document-item" key={`${doc.source}-${index}`}>
              <div>
                <p>{[doc.group, doc.task].filter(Boolean).join(" · ")}</p>
                <h2>{doc.title}</h2>
              </div>
              {doc.url ? (
                <a
                  href={doc.url}
                  download
                  className="text-link"
                  aria-label={`ดาวน์โหลด ${doc.title}`}
                >
                  <Download size={18} aria-hidden="true" />
                  <T text="ดาวน์โหลด" />{" "}
                  <span className="document-extension">
                    {doc.url.split(".").pop()?.toUpperCase()}
                  </span>
                </a>
              ) : (
                <span>
                  <T text="ไฟล์ต้นทางไม่พร้อมใช้งาน" />
                </span>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state" role="status">
          <T text="ไม่พบเอกสารที่ตรงกับ “" />
          {q}”
        </p>
      )}
    </>
  );
}
