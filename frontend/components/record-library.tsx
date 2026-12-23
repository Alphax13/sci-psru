import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Search,
  SquarePen,
  Images,
  MessagesSquare,
  Landmark,
  X,
} from "lucide-react";
import { site } from "@/config/site";
import type { RecordRow } from "./admin";
import { Remove } from "./manage-actions";
import { mutate } from "@php/lib/api";

function label(row: RecordRow) {
  const d = row.data;
  return String(d.title || d.name || d.alt || row.code);
}
function Thumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    <Image
      unoptimized
      src={src}
      onError={() => setFailed(true)}
      width={400}
      height={280}
      alt={alt}
    />
  ) : (
    <Images aria-hidden="true" />
  );
}
function Post({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p className={open || text.length <= 95 ? "" : "post-short"}>{text}</p>
      {text.length > 95 && (
        <button
          type="button"
          className="read-post"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "ย่อข้อความ" : "อ่านข้อความทั้งหมด"}
        </button>
      )}
    </>
  );
}
export function RecordLibrary({
  section,
  rows,
  initial,
  refresh,
}: {
  section: string;
  rows: RecordRow[];
  initial: string;
  refresh: () => void;
}) {
  const [q, search] = useState(initial);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const album = section === "album",
    fb = section === "facebook",
    services = section === "services";
  const group = (r: RecordRow) =>
    fb
      ? r.data.inactive
        ? "พ้นช่วงแสดงผล"
        : r.data.hidden
          ? "ซ่อนอยู่"
          : "เปิดแสดง"
      : services
        ? r.data.university
          ? "มหาวิทยาลัย"
          : "SCI SMART"
        : r.data.kind === "gallery"
          ? "แกลเลอรี"
          : "หน้าข้อมูล";
  const visible = rows.filter(
    (r) =>
      (!filter || group(r) === filter) &&
      [label(r), r.data.path, r.data.url, r.data.description]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <div className="library-tools">
        <label>
          <Search size={18} />
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder={
              album
                ? "ค้นหาจากคำอธิบายภาพ"
                : fb
                  ? "ค้นหาข้อความในโพสต์"
                  : "ค้นหาชื่อหรือที่อยู่เว็บ"
            }
            aria-label="ค้นหารายการ"
          />
        </label>
        {!album && (
          <select
            aria-label="กรองรายการ"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            {Array.from(new Set(rows.map(group))).map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        )}
        <small role="status">
          {visible.length} {album ? "ภาพ" : fb ? "โพสต์" : "รายการ"}
        </small>
      </div>
      {error && <p role="alert">{error}</p>}
      {!visible.length && (
        <div className="library-empty">
          <Search />
          <p>{rows.length ? "ไม่พบรายการที่ตรงกับการค้นหา" : "ยังไม่มีรายการ"}</p>
          {(filter || q) && (
            <button
              onClick={() => {
                search("");
                setFilter("");
              }}
            >
              <X size={16} />
              ล้างตัวกรอง
            </button>
          )}
        </div>
      )}
      <ul className={"library " + section}>
        {visible.map((r) => {
          const d = r.data,
            title = label(r);
          const url = String(
            album
              ? d.url
              : fb
                ? d.permalink
                : services
                  ? d.url || site.smartUrl
                  : d.path,
          );
          const Icon = services
            ? d.university
              ? Landmark
              : Layers
            : d.kind === "gallery"
              ? Images
              : FileText;
          const thumb = String((d.image as { url?: string } | null)?.url || "");
          return (
            <li key={r.code}>
              {album ? (
                <a
                  className="library-photo"
                  href={url}
                  target="_blank"
                  rel="noopener"
                >
                  <Thumb src={url} alt={title} />
                  <span>
                    <ArrowUpRight size={18} />
                  </span>
                </a>
              ) : fb ? (
                <div className="library-thumb">
                  {thumb && !d.inactive && !d.hidden ? (
                    <Thumb src={thumb} alt="" />
                  ) : (
                    <MessagesSquare size={24} />
                  )}
                </div>
              ) : (
                <span className="library-icon" data-university={!!d.university}>
                  <Icon size={22} />
                </span>
              )}
              <div className="library-text">
                {fb ? (
                  <>
                    <div className="post-meta">
                      <span data-muted={!!(d.hidden || d.inactive)}>
                        {group(r)}
                      </span>
                      {d.publishedAt ? (
                        <time>
                          {new Date(String(d.publishedAt)).toLocaleDateString(
                            "th-TH",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              timeZone: "Asia/Bangkok",
                            },
                          )}
                        </time>
                      ) : null}
                      <a href={url} target="_blank" rel="noopener">
                        ดูโพสต์ <ArrowUpRight size={14} />
                      </a>
                    </div>
                    <Post text={title} />
                  </>
                ) : (
                  <>
                    <strong>{title}</strong>
                    {album ? (
                      <small>
                        {String(d.width)} × {String(d.height)} px
                      </small>
                    ) : (
                      <a
                        className="library-source"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {url}
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </>
                )}
              </div>
              <div className="library-actions">
                <a
                  href={
                    "/admin/?section=" +
                    section +
                    "&edit=" +
                    encodeURIComponent(r.code)
                  }
                  aria-label={"แก้ไข " + title}
                >
                  <SquarePen size={16} />
                  แก้ไข
                </a>
                {fb && !d.inactive && (
                  <button
                    type="button"
                    className="toggle-post"
                    disabled={!!busy}
                    onClick={async () => {
                      setBusy(r.code);
                      setError("");
                      try {
                        await mutate(
                          "/admin/facebook/" + r.code + "/visibility",
                          { hidden: !d.hidden, revision: r.revision },
                        );
                        refresh();
                      } catch (err) {
                        setError(String(err));
                      } finally {
                        setBusy("");
                      }
                    }}
                  >
                    {d.hidden ? <Eye size={16} /> : <EyeOff size={16} />}
                    {busy === r.code ? "รอสักครู่" : d.hidden ? "แสดง" : "ซ่อน"}
                  </button>
                )}
                <Remove
                  section={section}
                  code={r.code}
                  revision={r.revision}
                  label={title.slice(0, 100)}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
