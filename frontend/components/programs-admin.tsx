import { Remove } from "./manage-actions";
import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  FileText,
  SquarePen,
  ExternalLink,
  ContactRound,
  Search,
} from "lucide-react";
import { programHref } from "@/features/programs/href";
import { programLevels } from "@/config/program-labels";
import type { RecordRow } from "./admin";
import type { ProgramDetails } from "@/types/content";

const levels = Object.entries(programLevels);
const program = (row: RecordRow) => row.data as unknown as ProgramDetails;
export function ProgramList({
  rows,
  initial,
}: {
  rows: RecordRow[];
  initial: URLSearchParams;
}) {
  const [level, setLevel] = useState(initial.get("level") || "");
  const [q, setQ] = useState(initial.get("q") || "");
  const results = rows.filter(
    (r) =>
      [
        program(r).name,
        program(r).englishName,
        program(r).year,
        program(r).degree,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (!level || program(r).level === level),
  );
  const links = new URLSearchParams({ section: "programs", level, q });
  return (
    <div className="program-admin">
      <div className="course-controls">
        <div className="staff-tabs">
          {[["", "ทั้งหมด"], ...levels].map(([k, v]) => (
            <button
              key={k}
              aria-pressed={level === k}
              onClick={() => setLevel(k)}
            >
              {v}
              <b>{rows.filter((r) => !k || program(r).level === k).length}</b>
            </button>
          ))}
        </div>
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label="ค้นหาหลักสูตร"
            placeholder="ค้นหาชื่อหลักสูตรหรือปี พ.ศ."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>
      {!results.length && <p className="cms-empty">ไม่พบหลักสูตรที่ตรงกับเงื่อนไข</p>}
      {levels.map(([k, v]) => {
        const group = results.filter((r) => program(r).level === k);
        if (!group.length) return null;
        return (
          <div className="course-group" key={k} data-level={k}>
            <h3>
              <GraduationCap size={21} />
              {v} · {group.length} หลักสูตร
            </h3>
            {group.map((row) => {
              const p = program(row);
              return (
                <article key={row.code} className="course-row">
                  <div>
                    <strong>{p.name}</strong>
                    <small>
                      หลักสูตร พ.ศ. {p.year}
                      {p.credits ? " · " + p.credits + " หน่วยกิต" : ""}
                    </small>
                  </div>
                  <span data-check={p.document?.status}>
                    <FileText size={15} />
                    {!p.document
                      ? "ยังไม่มีเอกสาร"
                      : p.document.status === "checked"
                        ? "ตรวจเอกสารแล้ว"
                        : "รอตรวจเอกสาร"}
                  </span>
                  <div className="course-links">
                    <a
                      href={programHref(p.slug)}
                      target="_blank"
                      rel="noopener"
                    >
                      <ExternalLink size={15} />
                      ดูหน้าเว็บ
                    </a>
                    <a
                      href={
                        "/admin/?" +
                        links.toString() +
                        "&edit=" +
                        encodeURIComponent(row.code)
                      }
                    >
                      <SquarePen size={15} />
                      แก้ไข
                    </a>
                    <Remove
                      section="programs"
                      code={row.code}
                      label={p.name}
                      revision={row.revision}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
export function ProgramForm({ row }: { row: RecordRow }) {
  const p = program(row),
    doc = p.document;
  const [remove, setRemove] = useState(false);
  return (
    <div className="program-admin">
      <input type="hidden" name="programForm" value="1" />
      <div className="course-top">
        <strong>{p.name}</strong>
        {row.code !== "new" && (
          <a href={programHref(p.slug)} target="_blank" rel="noopener">
            ดูหน้าเว็บ <ExternalLink size={15} />
          </a>
        )}
      </div>
      <fieldset>
        <legend>
          <GraduationCap />
          ข้อมูลหลักสูตร
        </legend>
        <label>
          ชื่อหลักสูตรภาษาไทย
          <input name="name" required maxLength={200} defaultValue={p.name} />
        </label>
        <label>
          ชื่อหลักสูตรภาษาอังกฤษ
          <input
            name="englishName"
            maxLength={300}
            defaultValue={p.englishName || ""}
          />
        </label>
        <label>
          ชื่อปริญญาและอักษรย่อ
          <input name="degree" maxLength={300} defaultValue={p.degree || ""} />
        </label>
        <label>
          ระดับการศึกษา
          <select name="level" defaultValue={p.level}>
            {levels.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          ปีหลักสูตร พ.ศ.
          <input
            name="year"
            type="number"
            min={2400}
            max={2700}
            required
            defaultValue={p.year}
          />
        </label>
        <label>
          ระยะเวลาศึกษา (ระบุหน่วย)
          <input
            name="duration"
            maxLength={100}
            defaultValue={p.duration || ""}
          />
        </label>
        <label>
          หน่วยกิตรวม
          <input
            name="credits"
            type="number"
            min={1}
            max={999}
            defaultValue={p.credits || ""}
          />
        </label>
      </fieldset>
      <fieldset>
        <legend>
          <BookOpen />
          เนื้อหาและแนวทางอาชีพ
        </legend>
        <label className="wide">
          รายละเอียดหลักสูตร
          <textarea
            name="overview"
            rows={5}
            maxLength={10000}
            defaultValue={p.overview || ""}
          />
        </label>
        <label className="wide">
          แนวทางอาชีพ (บรรทัดละหนึ่งรายการ)
          <textarea
            name="careerPaths"
            rows={4}
            maxLength={6000}
            defaultValue={p.careerPaths?.join("\n") || ""}
          />
        </label>
      </fieldset>
      <fieldset>
        <legend>
          <ContactRound />
          การรับสมัครและการติดต่อ
        </legend>
        <label>
          คุณสมบัติผู้สมัคร
          <textarea
            name="eligibility"
            rows={4}
            maxLength={4000}
            defaultValue={p.eligibility || ""}
          />
        </label>
        <label>
          ช่องทางติดต่อหลักสูตร
          <textarea
            name="contact"
            rows={4}
            maxLength={1000}
            defaultValue={p.contact || ""}
          />
        </label>
        <label className="wide">
          เว็บไซต์ข้อมูลหลักสูตรของมหาวิทยาลัย
          <input type="url" required name="url" defaultValue={p.url} />
        </label>
      </fieldset>
      <fieldset>
        <legend>
          <FileText />
          เอกสารอ้างอิง
        </legend>
        <small className="wide">
          ใช้ลิงก์ HTTPS ของมหาวิทยาลัยหรือ Google Drive เมื่อเปลี่ยนลิงก์
          ระบบจะระบุว่ารอตรวจเอกสาร
        </small>
        {doc && (
          <label className="wide">
            <input
              type="checkbox"
              checked={remove}
              onChange={(e) => setRemove(e.target.checked)}
              name="removeDocument"
              value="1"
            />{" "}
            นำเอกสารและเลขหน้าอ้างอิงออกเมื่อบันทึก
          </label>
        )}
        <label className="wide">
          ชื่อเอกสาร
          <input
            disabled={remove}
            name="documentTitle"
            maxLength={300}
            defaultValue={doc?.title || ""}
          />
        </label>
        <label>
          ลิงก์เปิดเอกสาร
          <input
            disabled={remove}
            type="url"
            name="viewerUrl"
            defaultValue={doc?.viewerUrl || ""}
          />
        </label>
        <label>
          ลิงก์ดาวน์โหลด PDF
          <input
            disabled={remove}
            type="url"
            name="directPdf"
            defaultValue={doc?.pdfUrl || ""}
          />
        </label>
        <label>
          หน้าอ้างอิงรายละเอียดหลักสูตร
          <input
            disabled={remove}
            type="number"
            min={1}
            max={9999}
            name="overviewPage"
            defaultValue={p.overviewPage || ""}
          />
        </label>
        <label>
          หน้าอ้างอิงแนวทางอาชีพ
          <input
            disabled={remove}
            type="number"
            min={1}
            max={9999}
            name="careersPage"
            defaultValue={p.careersPage || ""}
          />
        </label>
        <label className="wide">
          หมายเหตุเอกสาร
          <textarea
            disabled={remove}
            name="documentNote"
            maxLength={1500}
            rows={2}
            defaultValue={doc?.note || ""}
          />
        </label>
      </fieldset>
    </div>
  );
}
