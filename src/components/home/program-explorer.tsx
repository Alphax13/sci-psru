"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, BookOpen } from "lucide-react";
import type { ContentResult, ProgramDetails } from "@/types/content";
const levels = { bachelor: "ปริญญาตรี", master: "ปริญญาโท", doctoral: "ปริญญาเอก" };
export function ProgramExplorer({
  result,
}: {
  result: ContentResult<ProgramDetails>;
}) {
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const filtered = result.items.filter(
    (p) =>
      (level === "all" || p.level === level) &&
      p.name
        .toLocaleLowerCase("th")
        .includes(query.trim().toLocaleLowerCase("th")),
  );
  const availableLevels = [...new Set(result.items.map((p) => p.level))];
  return (
    <>
      <div className="program-controls">
        <div className="filters" role="group" aria-label="ระดับการศึกษา">
          <button
            onClick={() => {
              setLevel("all");
              setExpanded(false);
            }}
            aria-pressed={level === "all"}
          >
            ทุกระดับ
          </button>
          {availableLevels.map((l) => (
            <button
              key={l}
              aria-pressed={level === l}
              onClick={() => {
                setLevel(l);
                setExpanded(false);
              }}
            >
              {levels[l]}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">ค้นหาหลักสูตร</span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExpanded(false);
            }}
            placeholder="ค้นหาชื่อหลักสูตร"
          />
        </label>
      </div>
      <div aria-live="polite">
        {result.state !== "unavailable" && (
          <p className="result-count">
            พบ {filtered.length} รายการในชุดข้อมูลที่ตรวจสอบ
          </p>
        )}
        {filtered.length ? (
          <div className="program-grid">
            {filtered.slice(0, expanded ? undefined : 6).map((p) => (
              <article className="program-card" key={p.id}>
                <div className="program-card-top">
                  <BookOpen size={24} aria-hidden="true" />
                  <span>{levels[p.level]}</span>
                </div>
                <h3>
                  <Link href={`/programs/${p.slug}`}>
                    {p.name}
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </Link>
                </h3>
                <p>หลักสูตร พ.ศ. {p.year}</p>
                <div className="program-card-bottom">
                  <span>สถานะรับสมัคร: รอยืนยัน</span>
                  {p.pdfUrl && (
                    <a href={p.pdfUrl} aria-label={`เอกสารหลักสูตร ${p.name}`}>
                      เอกสาร
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            {result.state === "unavailable"
              ? "ยังไม่สามารถแสดงข้อมูลหลักสูตรได้ กรุณาใช้ฐานข้อมูลหลักสูตรคณะ"
              : "ไม่พบหลักสูตรที่ตรงกับคำค้น ลองใช้คำอื่นหรือเลือกระดับการศึกษาใหม่"}
          </p>
        )}
      </div>
      {filtered.length > 6 && (
        <button
          className="button button-outline load-more"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "แสดงรายการน้อยลง" : "แสดงหลักสูตรในชุดข้อมูลทั้งหมด"}
        </button>
      )}
      <p className="source-note">
        {result.message}
        {result.checkedAt && (
          <>
            {" "}
            · ตรวจข้อมูล{" "}
            {new Intl.DateTimeFormat("th-TH", {
              dateStyle: "long",
              timeZone: "Asia/Bangkok",
            }).format(new Date(result.checkedAt))}
          </>
        )}{" "}
        · <a href={result.source}>ดูแหล่งข้อมูล</a>
      </p>
    </>
  );
}
