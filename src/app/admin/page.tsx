import Link from "next/link";
import { LockKeyhole, LogOut, Plus, SquarePen } from "lucide-react";
import { authorized, ready } from "@/lib/cms/auth";
import { db, records } from "@/lib/cms/db";
import { categories } from "@/lib/cms/news";
import { sections, sectionKey, states, fieldLabels } from "@/lib/cms/sections";
import { programLevels } from "@/config/program-labels";
import {
  login,
  logout,
  saveArticle,
  saveRecord,
  saveCategory,
} from "./actions";
import "./admin.css";
import { ArticleForm } from "./article-form";
export const metadata = {
  title: "จัดการเว็บไซต์",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
const tabs = {
  news: "ข่าวสาร",
  categories: "หมวดข่าว",
  ...Object.fromEntries(
    Object.entries(sections).map(([key, v]) => [key, v.label]),
  ),
  audit: "ประวัติการแก้ไข",
};
const when = (date: string) =>
  new Date(date).toLocaleString("th-TH", {
    timeZone: "Asia/Bangkok",
    dateStyle: "medium",
    timeStyle: "short",
  });
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{
    section?: string;
    edit?: string;
    error?: string;
    saved?: string;
    q?: string;
  }>;
}) {
  const params = await searchParams;
  const section =
    typeof params.section === "string" && Object.hasOwn(tabs, params.section)
      ? params.section
      : "news";
  const edit = typeof params.edit === "string" ? params.edit : undefined;
  const q = typeof params.q === "string" ? params.q.slice(0, 200) : "";
  const { error, saved } = params;
  if (!(await authorized()))
    return (
      <main id="main" className="cms container" lang="th">
        <section className="cms-login">
          <LockKeyhole size={30} />
          <h1>จัดการเว็บไซต์</h1>
          {ready() ? (
            <form action={login}>
              <label>
                รหัสผ่านผู้ดูแล
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  name="password"
                  maxLength={256}
                />
              </label>
              {error && (
                <p role="alert">เข้าสู่ระบบไม่สำเร็จ หากลองหลายครั้งให้รอ 10 นาที</p>
              )}
              <button>เข้าสู่ระบบ</button>
            </form>
          ) : (
            <p>ยังไม่ได้ตั้งค่าบัญชีผู้ดูแล โปรดติดต่อผู้ดูแลเซิร์ฟเวอร์</p>
          )}
        </section>
      </main>
    );
  const group = sectionKey(section);
  return (
    <main id="main" className="cms container" lang="th">
      <div className="cms-heading">
        <div>
          <small>SCI PSRU / ADMIN</small>
          <h1>จัดการเว็บไซต์</h1>
        </div>
        <form action={logout}>
          <button>
            <LogOut size={16} />
            ออกจากระบบ
          </button>
        </form>
      </div>
      <div className="cms-grid">
        <nav aria-label="ระบบจัดการ">
          {Object.entries(tabs).map(([id, label]) => (
            <Link
              prefetch={false}
              key={id}
              href={"/admin?section=" + id}
              aria-current={section === id ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <section>
          {saved && <p role="status">บันทึกเรียบร้อยแล้ว</p>}
          {error && (
            <p role="alert">
              บันทึกไม่สำเร็จ ตรวจข้อมูล ขนาดรูป และคำอธิบายภาพ
              หากมีการแก้ไขพร้อมกันให้เปิดรายการล่าสุดอีกครั้ง
            </p>
          )}
          {section === "news" && <News edit={edit} q={q} />}
          {section === "categories" && (
            <>
              <h2>หมวดข่าว</h2>
              <form action={saveCategory}>
                <label>
                  ชื่อหมวดใหม่
                  <input required name="name" maxLength={80} />
                </label>
                <button>เพิ่มหมวด</button>
              </form>
              {categories().items.map((c) => (
                <div key={c.id} className="cms-row">
                  {c.name}
                  <small>{c.count} ข่าวเผยแพร่</small>
                </div>
              ))}
            </>
          )}
          {group && <Content group={group} edit={edit} q={q} />}
          {section === "audit" && (
            <>
              <h2>การแก้ไขล่าสุด</h2>
              {db()
                .prepare("SELECT * FROM audit ORDER BY id DESC LIMIT 100")
                .all()
                .map((r) => (
                  <div className="cms-row" key={Number(r.id)}>
                    <span>
                      {String(r.target)} · {String(r.action)}
                    </span>
                    <small>{when(String(r.at).replace(" ", "T") + "Z")}</small>
                  </div>
                ))}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
function Filter({ q, group }: { q: string; group: string }) {
  return (
    <form action="/admin" className="cms-filter">
      <input type="hidden" name="section" value={group} />
      <input
        aria-label="ค้นหารายการ"
        name="q"
        defaultValue={q}
        placeholder="ค้นหารายการ"
      />
      <button>ค้นหา</button>
    </form>
  );
}
function News({ edit, q }: { edit?: string; q: string }) {
  if (edit) {
    const item =
      edit === "new"
        ? undefined
        : db()
            .prepare(
              "SELECT id,title,body,category,state,revision,alt,image IS NOT NULL AS photo FROM articles WHERE id=?",
            )
            .get(edit);
    if (!item && edit !== "new") return <p>ไม่พบข่าว</p>;
    const options = categories().items;
    const extra = new Set(
      item
        ? db()
            .prepare("SELECT category FROM article_categories WHERE article=?")
            .all(item.id)
            .map((r) => Number(r.category))
        : [],
    );
    return (
      <>
        <h2>{item ? "แก้ไขข่าว" : "เขียนข่าวใหม่"}</h2>
        <ArticleForm action={saveArticle} hasPhoto={item?.photo === 1}>
          <input type="hidden" name="id" value={String(item?.id ?? "")} />
          <input
            type="hidden"
            name="revision"
            value={Number(item?.revision ?? 0)}
          />
          <label>
            หัวข้อข่าว
            <input
              required
              name="title"
              defaultValue={String(item?.title ?? "")}
              maxLength={300}
            />
          </label>
          <label>
            หมวดข่าวหลัก
            <select name="category" defaultValue={String(item?.category ?? 8)}>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="cms-extra">
            <legend>หมวดเพิ่มเติม (เลือกได้หลายหมวด)</legend>
            {options.map((c) => (
              <label key={c.id}>
                <input
                  type="checkbox"
                  name="extra"
                  value={c.id}
                  defaultChecked={extra.has(c.id)}
                />{" "}
                {c.name}
              </label>
            ))}
          </fieldset>
          <label>
            เนื้อหาข่าว
            <textarea
              required
              name="body"
              rows={12}
              maxLength={80000}
              defaultValue={String(item?.body ?? "")}
            />
          </label>
          <label>
            ภาพปก JPG, PNG หรือ WebP ไม่เกิน 4 MB และ 24 ล้านพิกเซล
            <input
              type="file"
              name="photo"
              accept="image/jpeg,image/png,image/webp"
            />
          </label>
          {item?.photo === 1 && (
            <label>
              <input type="checkbox" name="remove" /> ลบภาพเดิม
            </label>
          )}
          <label>
            คำอธิบายภาพ (จำเป็นเมื่อมีภาพ)
            <input
              name="alt"
              defaultValue={String(item?.alt ?? "")}
              maxLength={300}
            />
          </label>
          <label>
            สถานะ
            <select name="state" defaultValue={String(item?.state ?? "draft")}>
              {Object.entries(states).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button>บันทึกข่าว</button> <Link href="/admin">ยกเลิก</Link>
        </ArticleForm>
      </>
    );
  }
  const rows = db()
    .prepare(
      "SELECT id,title,state,updated FROM articles WHERE instr(lower(title),lower(?)) ORDER BY updated DESC",
    )
    .all(q);
  return (
    <>
      <div className="cms-heading">
        <h2>ข่าวสาร</h2>
        <Link className="cms-primary" href="/admin?edit=new">
          <Plus size={18} />
          เขียนข่าว
        </Link>
      </div>
      <Filter group="news" q={q} />
      {!rows.length && <p>ยังไม่มีข่าวในรายการนี้</p>}
      {rows.map((r) => (
        <div key={Number(r.id)} className="cms-row">
          <div>
            <strong>{String(r.title)}</strong>
            <small>
              {states[String(r.state) as keyof typeof states]} ·{" "}
              {when(String(r.updated))}
            </small>
          </div>
          {r.state === "published" && (
            <Link href={"/news/" + r.id}>เปิดข่าว</Link>
          )}
          <Link href={"/admin?edit=" + r.id}>
            <SquarePen size={16} />
            แก้ไข
          </Link>
        </div>
      ))}
    </>
  );
}
function Content({
  group,
  edit,
  q,
}: {
  group: keyof typeof sections;
  edit?: string;
  q: string;
}) {
  const rows = records(group);
  const row = rows.find((r) => r.code === edit);
  const config = sections[group];
  return (
    <>
      <h2>{config.label}</h2>
      {row ? (
        <form action={saveRecord}>
          <input type="hidden" name="section" value={group} />
          <input type="hidden" name="code" value={row.code} />
          <input type="hidden" name="revision" value={row.revision} />
          {config.fields.map((key) => {
            const raw = row.data[key],
              value = Array.isArray(raw) ? raw.join("\n") : String(raw ?? "");
            return (
              <label key={key}>
                {fieldLabels[key]}
                {key === "level" ? (
                  <select name={key} defaultValue={value}>
                    {Object.entries(programLevels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                ) : key === "html" || key === "details" ? (
                  <textarea
                    name={key}
                    rows={key === "html" ? 18 : 6}
                    defaultValue={value}
                  />
                ) : (
                  <input
                    name={key}
                    required={key !== "email"}
                    type={
                      key === "email"
                        ? "email"
                        : key === "year"
                          ? "number"
                          : "text"
                    }
                    defaultValue={value}
                    maxLength={group === "facebook" ? 1500 : 200}
                  />
                )}
              </label>
            );
          })}
          <button>บันทึกการแก้ไข</button>{" "}
          <Link href={"/admin?section=" + group}>ยกเลิก</Link>
        </form>
      ) : (
        <>
          <Filter group={group} q={q} />
          {rows.map(({ code, data }) => {
            const label = String(data.name ?? data.title ?? data.alt);
            return label.toLowerCase().includes(q.toLowerCase()) ? (
              <div className="cms-row" key={code}>
                <div>
                  {label}
                  <small>{String(data.group ?? data.path ?? code)}</small>
                </div>
                <Link
                  href={
                    "/admin?section=" +
                    group +
                    "&edit=" +
                    encodeURIComponent(code)
                  }
                >
                  <SquarePen size={16} />
                  แก้ไข
                </Link>
              </div>
            ) : null;
          })}
        </>
      )}
    </>
  );
}
