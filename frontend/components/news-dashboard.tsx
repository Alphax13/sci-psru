/* eslint-disable @next/next/no-html-link-for-pages -- static CMS */
import { Remove } from "./manage-actions";
import { useState } from "react";
import {
  Newspaper,
  CheckCircle2,
  FilePenLine,
  Archive,
  Eye,
  SquarePen,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  ImageIcon,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import type { Article } from "./admin";
import { states } from "@/lib/cms/sections";
import { apiBase } from "@php/lib/api";

export function Dashboard({
  items,
  q,
  notice,
}: {
  items: Article[];
  q: string;
  notice?: string;
}) {
  const [search, setSearch] = useState(q),
    [category, setCategory] = useState(""),
    [source, setSource] = useState(""),
    [status, setStatus] = useState(""),
    [page, setPage] = useState(1);
  const categories = [...new Set(items.flatMap((a) => a.category_names))].sort(
    (a, b) => a.localeCompare(b, "th"),
  );
  const filtered = items.filter(
    (a) =>
      (!status || a.state === status) &&
      (!category || a.category_names.includes(category)) &&
      (!source || (source === "wp") === a.id < 0) &&
      a.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const cards = [
    ["", "ข่าวทั้งหมด", Newspaper],
    ["published", "เผยแพร่แล้ว", CheckCircle2],
    ["draft", "ฉบับร่าง", FilePenLine],
    ["archived", "เก็บเข้าคลัง", Archive],
  ] as const;
  return (
    <>
      <div className="desk-title">
        <div>
          <small>จัดการเนื้อหา　/　ข่าวสาร</small>
          <h2>จัดการข่าวสาร</h2>
        </div>
        <a className="cms-primary" href="/admin/?edit=new">
          <Plus size={18} />
          เขียนข่าว
        </a>
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className="metrics">
        {cards.map(([key, label, Icon]) => (
          <button
            key={key}
            aria-pressed={key === status}
            onClick={() => {
              setStatus(key);
              setPage(1);
            }}
          >
            <span>
              {label}
              <b>
                {items
                  .filter((a) => !key || a.state === key)
                  .length.toLocaleString()}
              </b>
            </span>
            <Icon size={23} />
          </button>
        ))}
      </div>
      <div className="desk-list">
        <div className="desk-filters">
          <label>
            ค้นหาข่าว
            <div>
              <Search size={17} />
              <input
                type="search"
                placeholder="ค้นหาชื่อข่าว"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </label>
          <label>
            หมวดหมู่
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">ทุกหมวดหมู่</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            แหล่งที่มา
            <select
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                setPage(1);
              }}
            >
              <option value="">ทั้งหมด</option>
              <option value="cms">CMS</option>
              <option value="wp">WordPress</option>
            </select>
          </label>
          <label>
            สถานะ
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {cards.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <button
            title="ล้างตัวกรอง"
            aria-label="ล้างตัวกรอง"
            onClick={() => {
              setSearch("");
              setCategory("");
              setStatus("");
              setSource("");
              setPage(1);
            }}
          >
            <RotateCcw size={17} />
          </button>
        </div>
        <div className="desk-row desk-labels">
          <span>ชื่อข่าว</span>
          <span>หมวดหมู่</span>
          <span>แหล่งที่มา</span>
          <span>สถานะ</span>
          <span>วันที่</span>
          <span>จัดการ</span>
        </div>
        {filtered.slice((page - 1) * 10, page * 10).map((a) => {
          const url = "/news/detail/?id=" + a.id,
            edit = "/admin/?edit=" + a.id;
          const src =
            a.thumbnail ||
            (a.photo ? apiBase + "/admin/news/" + a.id + "/image" : null);
          return (
            <article className="desk-row" key={a.id}>
              <a className="story-name" href={a.id < 0 ? url : edit}>
                {src ? (
                  <Image unoptimized src={src} alt="" width={68} height={46} />
                ) : (
                  <span>
                    <ImageIcon size={20} />
                  </span>
                )}
                <b>{a.title}</b>
              </a>
              <div>{a.category_names.join(" · ") || "ไม่ระบุ"}</div>
              <span>{a.id < 0 ? "WordPress" : "CMS"}</span>
              <span className="cms-state" data-state={a.state}>
                {states[a.state]}
              </span>
              <time>
                {new Date(
                  a.id < 0
                    ? a.updated_at
                    : a.updated_at.replace(" ", "T") + "Z",
                ).toLocaleDateString("th-TH", {
                  day: "numeric",
                  month: "short",
                  year: "2-digit",
                  timeZone: "Asia/Bangkok",
                })}
              </time>
              <div className="desk-actions">
                {
                  <a href={edit} title="แก้ไข" aria-label={"แก้ไข " + a.title}>
                    <SquarePen size={17} />
                  </a>
                }
                <Remove
                  compact
                  section={a.id < 0 ? "wordpress" : "news"}
                  code={a.id}
                  revision={a.revision}
                  label={a.title}
                />
                {a.state === "published" && (
                  <a href={url} title="เปิดข่าว" aria-label={"เปิดข่าว " + a.title}>
                    <Eye size={18} />
                  </a>
                )}
              </div>
            </article>
          );
        })}
        {!filtered.length && <p className="cms-empty">ไม่พบข่าวที่ตรงกับตัวกรอง</p>}
        <div className="desk-pager">
          <span>
            {filtered.length} รายการ · หน้า {page} / {pages}
          </span>
          <button
            disabled={page === 1}
            aria-label="หน้าก่อนหน้า"
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            disabled={page === pages}
            aria-label="หน้าถัดไป"
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <small>
        ข่าว WordPress แก้หัวข้อ คำโปรย หรือลบออกจากเว็บคณะได้ โดยไม่กระทบต้นฉบับ
      </small>
    </>
  );
}
