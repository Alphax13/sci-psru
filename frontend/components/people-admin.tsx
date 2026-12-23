import { Remove } from "./manage-actions";
import { useState } from "react";
import Image from "next/image";
import {
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  Landmark,
  SquarePen,
  UserRound,
  Users,
} from "lucide-react";
import type { RecordRow } from "./admin";

const groups = [
  ["executive", "ผู้บริหาร", Landmark],
  ["chairs", "ประธานหลักสูตรสาขาวิชา", GraduationCap],
  ["academic", "คณาจารย์ตามสาขาวิชา", BookOpen],
  ["support", "สายสนับสนุน", BriefcaseBusiness],
] as const;
const groupOf = (row: RecordRow) => String(row.data.group || "");
const details = (row: RecordRow) =>
  Array.isArray(row.data.details) ? row.data.details.map(String) : [];
const heading = (row: RecordRow) =>
  groupOf(row) === "academic"
    ? details(row)[0] || "ยังไม่ระบุสาขาวิชา"
    : String(row.data.section || "ยังไม่ระบุหน่วยงาน");
const branch = (row: RecordRow) =>
  ["academic", "chairs"].includes(groupOf(row)) ? details(row)[0] : "";
export function RoleFields({ row }: { row: RecordRow }) {
  const lines = details(row);
  const [group, setGroup] = useState(groupOf(row));
  const academic = ["academic", "chairs"].includes(group);
  const executive = group === "executive";
  const labelled = (key: string) =>
    lines
      .find((l) => l.startsWith(key) && /[:：]/.test(l))
      ?.replace(/^[^:：]*[:：]\s*/, "");
  const extra = lines
    .slice(academic || executive ? 1 : 0)
    .filter((l) => !/^(ตำแหน่ง|ระดับ)\s*[:：]/.test(l));
  return (
    <>
      <label>
        กลุ่มบุคลากร
        <select
          name="group"
          value={group}
          onChange={(e) => setGroup(e.target.value)}
        >
          {groups.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        หน่วยงาน / ส่วนงาน
        <input
          name="unit"
          required
          maxLength={200}
          defaultValue={String(row.data.section || "")}
        />
      </label>
      <input type="hidden" name="structuredRole" value="1" />
      {academic && (
        <label>
          สาขาวิชา
          <input
            name="branch"
            required
            maxLength={300}
            defaultValue={lines[0]}
          />
        </label>
      )}
      <div className="role-fields">
        <label>
          ตำแหน่ง
          <input
            name="position"
            required={!academic}
            maxLength={300}
            defaultValue={String(
              row.data.position ||
                labelled("ตำแหน่ง") ||
                (executive ? lines[0] : "") ||
                "",
            )}
          />
        </label>
        <label>
          ระดับ
          <input
            name="rank"
            list="staff-ranks"
            maxLength={150}
            defaultValue={String(row.data.rank || labelled("ระดับ") || "")}
          />
        </label>
        <datalist id="staff-ranks">
          <option value="ปฏิบัติการ" />
          <option value="ชำนาญการ" />
        </datalist>
      </div>
      <label>
        รายละเอียดเพิ่มเติม
        <textarea name="details" rows={2} defaultValue={extra.join("\n")} />
      </label>
    </>
  );
}
export function PersonContext({ row }: { row: RecordRow }) {
  const group = groups.find(([key]) => key === groupOf(row));
  return (
    <div className="staff-context">
      <Users size={19} />
      <strong>{group?.[1] || "อื่น ๆ"}</strong>
      <span>{heading(row)}</span>
      {groupOf(row) !== "academic" &&
        details(row).map((d, i) => <span key={i}>{d}</span>)}
    </div>
  );
}
export function PeopleAdmin({
  rows,
  initial,
}: {
  rows: RecordRow[];
  initial: URLSearchParams;
}) {
  const [current, setCurrent] = useState(initial.get("group") || "");
  const [query, setQuery] = useState(initial.get("q") || "");
  const [part, setPart] = useState(initial.get("part") || "");
  const [subject, setSubject] = useState(initial.get("subject") || "");
  const scoped = rows.filter((r) => !current || groupOf(r) === current);
  const sections = [...new Set(scoped.map(heading))];
  const branches = [...new Set(scoped.map(branch).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "th"),
  );
  const filtered = scoped.filter(
    (row) =>
      (!part || part === heading(row)) &&
      (!subject || subject === branch(row)) &&
      [row.data.name, row.data.email, heading(row), ...details(row)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const params = new URLSearchParams({ section: "people" });
  if (current) params.set("group", current);
  if (part) params.set("part", part);
  if (subject) params.set("subject", subject);
  if (query) params.set("q", query);
  function choose(group: string) {
    setCurrent(group);
    setPart("");
    setSubject("");
  }
  const all = [["", "ทั้งหมด", Users] as const, ...groups];
  return (
    <div className="staff-directory">
      <div className="staff-tabs" role="group" aria-label="กลุ่มบุคลากร">
        {all.map(([key, label, Icon]) => (
          <button
            type="button"
            key={key}
            aria-pressed={current === key}
            onClick={() => choose(key)}
          >
            <Icon size={17} />
            {label}
            <b>
              {key
                ? rows.filter((row) => groupOf(row) === key).length
                : rows.length}
            </b>
          </button>
        ))}
      </div>
      <div className="staff-search">
        <label>
          ค้นหาบุคลากร
          <input
            type="search"
            placeholder="ชื่อ ตำแหน่ง สาขาวิชา หรืออีเมล"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {current && current !== "academic" && (
          <label>
            {current === "chairs" ? "ระดับปริญญา" : "กลุ่มงาน"}
            <select value={part} onChange={(e) => setPart(e.target.value)}>
              <option value="">ทั้งหมด</option>
              {sections.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/^ประธานหลักสูตรสาขาวิชา \((.+)\)$/, "$1")}
                </option>
              ))}
            </select>
          </label>
        )}
        {!!branches.length && (
          <label>
            สาขาวิชา
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              <option value="">ทุกสาขาวิชา</option>
              {branches.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          onClick={() => {
            choose("");
            setQuery("");
          }}
        >
          ล้างตัวกรอง
        </button>
      </div>
      <small aria-live="polite">
        แสดง {filtered.length} จาก {rows.length} รายการ
      </small>
      {!filtered.length && <p className="cms-empty">ไม่พบรายชื่อที่ตรงกับตัวกรอง</p>}
      {groups.map(([id, label, Icon]) => {
        const members = filtered.filter((r) => groupOf(r) === id);
        if (!members.length) return null;
        return (
          <div className="staff-group" data-group={id} key={id}>
            <h3>
              <Icon size={21} />
              {label}
              <span>{members.length}</span>
            </h3>
            {[...new Set(members.map(heading))].map((title) => {
              const list = members.filter((r) => heading(r) === title);
              return (
                <div className="staff-block" key={title}>
                  <h4>
                    {title}
                    <span>{list.length} รายการ</span>
                  </h4>
                  {list.map((row) => {
                    const name = String(row.data.name || row.code);
                    const img = row.data.image;
                    return (
                      <div className="staff-line" key={row.code}>
                        {typeof img === "string" && img ? (
                          <Image
                            src={img}
                            unoptimized
                            alt=""
                            width={44}
                            height={52}
                          />
                        ) : (
                          <UserRound size={26} />
                        )}
                        <div>
                          <strong>{name}</strong>
                          {!!row.data.email && (
                            <small>{String(row.data.email)}</small>
                          )}
                        </div>
                        <div className="staff-role">
                          {details(row).length
                            ? details(row).map((d, i) => <div key={i}>{d}</div>)
                            : "ยังไม่ระบุ"}
                        </div>
                        <div className="staff-actions">
                          <a
                            href={
                              "/admin/?" +
                              params.toString() +
                              "&edit=" +
                              encodeURIComponent(row.code)
                            }
                            aria-label={"แก้ไข " + name + " " + title}
                          >
                            <SquarePen size={16} />
                            แก้ไข
                          </a>
                          <Remove
                            section="people"
                            code={row.code}
                            label={name}
                            revision={row.revision}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
