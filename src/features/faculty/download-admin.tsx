"use client";
import { useState, type FormEvent } from "react";
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import {
  catalog,
  matches,
  type Change,
  type Original,
  type Entry,
} from "./downloads";
import "./downloads.css";
export function DownloadAdmin({
  documents,
  changes,
  base = "/api/downloads",
  save,
}: {
  documents: Original[];
  changes: Change[];
  base?: string;
  save?: (form: FormData) => Promise<unknown>;
}) {
  const rows = catalog(documents, changes, base);
  const categories = [...new Set(rows.map((r) => r.category))];
  const [editing, edit] = useState<Entry | null | undefined>();
  const [q, search] = useState("");
  const [category, filter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const visible = rows.filter((r) => matches(r, q, category));
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const button = (e.nativeEvent as SubmitEvent).submitter;
    const remove = button?.getAttribute("name") === "remove";
    if (
      remove &&
      !confirm(
        editing?.code.length === 20
          ? "ลบรายการ “" +
              editing.title +
              "” จากเว็บไซต์นี้หรือไม่? ไฟล์ต้นฉบับยังเปิดได้ด้วยลิงก์เดิม"
          : "ลบไฟล์ “" + editing?.title + "” อย่างถาวรหรือไม่",
      )
    )
      return;
    const body = new FormData(e.currentTarget);
    if (remove) {
      body.set("remove", "1");
      body.delete("file");
      body.delete("title");
      body.delete("category");
    }
    const file = body.get("file");
    if (file instanceof File && file.size > 2097152)
      return setError("ไฟล์มีขนาดเกิน 2 MB");
    setBusy(true);
    setError("");
    try {
      if (save) await save(body);
      else {
        const res = await fetch("/admin/downloads", { method: "POST", body });
        if (!res.ok) throw Error((await res.json()).message);
      }
      window.location.reload();
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    }
  }
  function open(row: Entry | null | undefined) {
    edit(row);
    setError("");
    window.scrollTo(0, 0);
  }
  return (
    <div className="dl-admin">
      <div className="dl-bar">
        <h2>ไฟล์ดาวน์โหลด</h2>
        <a href="/downloads" target="_blank" rel="noreferrer">
          ดูหน้าดาวน์โหลด ↗
        </a>
        {editing === undefined && (
          <button className="button" onClick={() => open(null)}>
            <Plus size={18} />
            เพิ่มไฟล์
          </button>
        )}
      </div>
      {editing !== undefined ? (
        <form onSubmit={submit} className="dl-form">
          <h3>{editing ? "แก้ไขไฟล์" : "เพิ่มไฟล์"}</h3>
          <input type="hidden" name="code" value={editing?.code || ""} />
          <input type="hidden" name="revision" value={editing?.revision || 0} />
          <label>
            ชื่อเอกสาร
            <input
              required
              name="title"
              maxLength={200}
              defaultValue={editing?.title}
            />
          </label>
          <label>
            หมวดหมู่
            <input
              required
              name="category"
              list="dl-groups"
              maxLength={80}
              placeholder="เลือกหมวดเดิมหรือพิมพ์ชื่อหมวดใหม่"
              defaultValue={editing?.category || category}
            />
          </label>
          <datalist id="dl-groups">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <label>
            {editing ? "แทนที่ไฟล์เดิม (เว้นว่างเพื่อใช้ไฟล์เดิม)" : "เลือกไฟล์"}
            <input
              required={!editing}
              type="file"
              name="file"
              accept=".pdf,.docx,.xlsx"
            />
            PDF, DOCX หรือ XLSX ไม่เกิน 2 MB
          </label>
          <label>
            <input
              type="checkbox"
              name="published"
              value="1"
              defaultChecked={editing?.published}
            />{" "}
            เผยแพร่ในหน้าดาวน์โหลด
          </label>
          {editing?.code.length === 20 && (
            <small>การซ่อนจากรายการไม่ปิดลิงก์ไฟล์ต้นฉบับที่เคยเผยแพร่</small>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="dl-bar">
            <button className="button" disabled={busy}>
              บันทึก
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => open(undefined)}
            >
              ยกเลิก
            </button>
            {editing && (save || editing.code.length === 36) && (
              <button disabled={busy} name="remove" formNoValidate>
                <Trash2 size={16} />
                ลบไฟล์
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
          <div className="dl-bar">
            <input
              type="search"
              placeholder="ค้นหาชื่อเอกสาร"
              aria-label="ค้นหาชื่อเอกสาร"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="หมวดหมู่"
              value={category}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">ทุกหมวดหมู่</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <p role="status">พบ {visible.length} รายการ</p>
          {categories.map((c) => {
            const files = visible.filter((r) => r.category === c);
            return files.length ? (
              <div key={c}>
                <h3 className="dl-title">
                  <FolderOpen size={20} />
                  {c} ({files.length})
                </h3>
                {files.map((row) => (
                  <div className="dl-row" key={row.code}>
                    <div>
                      {row.title}
                      <small>
                        {row.ext.toUpperCase()} ·{" "}
                        {row.published ? "เผยแพร่" : "ซ่อนอยู่"}
                      </small>
                    </div>
                    <button
                      aria-label={"แก้ไข " + row.title}
                      onClick={() => open(row)}
                    >
                      <Pencil size={16} />
                      แก้ไข
                    </button>
                  </div>
                ))}
              </div>
            ) : null;
          })}
        </>
      )}
    </div>
  );
}
