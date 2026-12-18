import Link from "next/link";
import Image from "next/image";
import {
  LockKeyhole,
  LogOut,
  Plus,
  SquarePen,
  ExternalLink,
  Download,
  Newspaper,
  Layers,
  Landmark,
  Users,
  BookOpen,
  LayoutGrid,
  MessagesSquare,
  Images,
  History,
  Search,
  Menu,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/config/site";
import { DownloadAdmin } from "@/features/faculty/download-admin";
import { getFacultyPages } from "@/lib/integrations/faculty-pages";
import { downloadChanges } from "@/lib/cms/downloads";
import { MobileMenu } from "./mobile-menu";
import { Portrait } from "./portrait";
import {
  facebookSettings,
  facebookStatus,
} from "@/lib/integrations/facebook-sync";
import { mapping } from "@/lib/cms/db";
import { SyncButton } from "./sync-button";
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
  refreshFacebook,
  toggleFacebook,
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
  downloads: "ไฟล์ดาวน์โหลด",
  categories: "หมวดข่าว",
  ...Object.fromEntries(
    Object.entries(sections).map(([key, v]) => [key, v.label]),
  ),
  audit: "ประวัติการแก้ไข",
};
const icons: Record<string, LucideIcon> = {
  news: Newspaper,
  categories: Layers,
  downloads: Download,
  pages: Landmark,
  people: Users,
  programs: BookOpen,
  services: LayoutGrid,
  facebook: MessagesSquare,
  album: Images,
  audit: History,
};
function Masthead({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="cms-head">
      <div className="container">
        <div className="cms-brand">
          <Image
            src="/images/faculty-logo.png"
            alt=""
            width={56}
            height={56}
            priority
          />
          <div>
            <strong>{site.name}</strong>
            <span>{site.university}</span>
          </div>
        </div>
        <div className="cms-tools">
          <Link href="/">
            <ExternalLink size={17} />
            ดูเว็บไซต์
          </Link>
          {signedIn && (
            <form action={logout}>
              <button>
                <LogOut size={17} />
                ออกจากระบบ
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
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
      <main id="main" className="cms" lang="th">
        <Masthead />
        <section className="cms-login">
          <LockKeyhole size={28} />
          <h1>ระบบจัดการเว็บไซต์</h1>
          <p>สำหรับผู้ดูแลเว็บไซต์คณะวิทยาศาสตร์และเทคโนโลยี</p>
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
    <main id="main" className="cms" lang="th">
      <Masthead signedIn />
      <div className="cms-grid container">
        <nav aria-label="ระบบจัดการ">
          <h1>ระบบจัดการเว็บไซต์</h1>
          <MobileMenu key={section}>
            <Menu size={18} />
            เมนูจัดการ
          </MobileMenu>
          <div id="cms-navigation">
            {Object.entries(tabs).map(([id, label]) => {
              const Icon = icons[id];
              return (
                <Link
                  prefetch={false}
                  key={id}
                  href={"/admin?section=" + id}
                  aria-current={section === id ? "page" : undefined}
                >
                  <Icon size={19} aria-hidden />
                  {label}
                </Link>
              );
            })}
          </div>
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
          {section === "downloads" && (
            <DownloadAdmin
              documents={
                getFacultyPages().pages.find((p) => p.path === "/downloads")
                  ?.documents || []
              }
              changes={downloadChanges(true)}
            />
          )}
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
      <div>
        <Search size={18} aria-hidden />
        <input
          aria-label="ค้นหารายการ"
          name="q"
          defaultValue={q}
          placeholder={group === "news" ? "ค้นหาข่าว" : "ค้นหารายการ"}
        />
      </div>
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
      `WITH news AS (
        SELECT a.id,a.title,a.body,a.state,a.updated,
        (SELECT group_concat(c.name, ' · ') FROM categories c WHERE c.id=a.category OR c.id IN
        (SELECT category FROM article_categories WHERE article=a.id)) AS labels
        FROM articles a
      ) SELECT id,title,state,updated,labels FROM news
      WHERE instr(lower(title),lower(?)) OR instr(lower(body),lower(?)) OR instr(lower(labels),lower(?))
      ORDER BY updated DESC,id DESC`,
    )
    .all(q, q, q);
  return (
    <>
      <h2>ข่าวสาร</h2>
      <div className="cms-heading">
        <Link className="cms-primary" href="/admin?edit=new">
          <Plus size={18} />
          เขียนข่าว
        </Link>
        <Filter group="news" q={q} />
      </div>
      {!rows.length ? (
        <div className="cms-empty">
          <Newspaper size={32} />
          <p>{q ? "ไม่พบข่าวที่ตรงกับคำค้น" : "ยังไม่มีข่าวในรายการนี้"}</p>
          {q && <Link href="/admin">ล้างคำค้น</Link>}
        </div>
      ) : (
        <table className="cms-news">
          <thead>
            <tr>
              {["ลำดับ", "ชื่อข่าว", "หมวดข่าว", "สถานะ", "แก้ไขล่าสุด", "จัดการ"].map(
                (t) => (
                  <th key={t} scope="col">
                    {t}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={Number(r.id)}>
                <td>{i + 1}</td>
                <th scope="row">
                  <Link prefetch={false} href={"/admin?edit=" + r.id}>
                    {String(r.title)}
                  </Link>
                </th>
                <td>{String(r.labels)}</td>
                <td>
                  <span className="cms-state" data-state={String(r.state)}>
                    {states[String(r.state) as keyof typeof states]}
                  </span>
                </td>
                <td>
                  <time dateTime={String(r.updated)}>
                    {when(String(r.updated))}
                  </time>
                </td>
                <td>
                  {r.state === "published" && (
                    <Link href={"/news/" + r.id}>เปิดข่าว</Link>
                  )}
                  <Link prefetch={false} href={"/admin?edit=" + r.id}>
                    <SquarePen size={16} />
                    แก้ไข
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
function FacebookControls() {
  const { problem, auto } = facebookSettings();
  const status = facebookStatus();
  const meta = mapping("meta").facebook;
  const messages = {
    running: "กำลังดึงโพสต์…",
    success:
      "รับโพสต์สาธารณะ " +
      status.count +
      " รายการ" +
      (status.missing ? " · โหลดภาพไม่ได้ " + status.missing + " รายการ" : ""),
    error: "ดึงข้อมูลไม่สำเร็จ ยังคงใช้ข้อมูลเดิม",
    empty: "ไม่พบโพสต์ใหม่จาก API ยังคงใช้ข้อมูลเดิม",
    access: "ตรวจสอบสิทธิ์ Token และเพจของคณะ ยังคงใช้ข้อมูลเดิม",
  };
  return (
    <div className="cms-facebook">
      <div>
        <strong>
          {problem
            ? "ยังไม่เชื่อมต่อ Facebook"
            : auto
              ? "ดึงโพสต์อัตโนมัติทุก 30 นาที"
              : "ปิดการดึงอัตโนมัติ"}
        </strong>
        {problem && <p>{problem}</p>}
        <small>ข้อมูลล่าสุด {when(String(meta.checkedAt))}</small>
        {status.result && (
          <p role="status">
            {messages[status.result]}{" "}
            {status.attempt && when(new Date(status.attempt).toISOString())}
          </p>
        )}
      </div>
      <form action={refreshFacebook}>
        <SyncButton disabled={!!problem} />
      </form>
    </div>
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
  const rows = records(group).filter(
    (r) => group !== "facebook" || !r.data.inactive,
  );
  if (group === "facebook")
    rows.sort((a, b) =>
      String(b.data.publishedAt ?? "").localeCompare(
        String(a.data.publishedAt ?? ""),
      ),
    );
  const row = rows.find((r) => r.code === edit);
  const config = sections[group];
  return (
    <>
      <h2>{config.label}</h2>
      {group === "facebook" && !row && <FacebookControls />}
      {row ? (
        <form action={saveRecord}>
          <input type="hidden" name="section" value={group} />
          <input type="hidden" name="code" value={row.code} />
          <input type="hidden" name="revision" value={row.revision} />
          {group === "people" && (
            <Portrait
              key={row.code + ":" + row.revision}
              current={
                typeof row.data.image === "string" ? row.data.image : null
              }
            />
          )}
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
                  <small>
                    {group === "facebook"
                      ? (data.hidden ? "ซ่อนอยู่" : "เปิดให้แสดง") +
                        (data.publishedAt
                          ? " · " + when(String(data.publishedAt))
                          : "")
                      : String(data.group ?? data.path ?? code)}
                  </small>
                </div>
                {group === "facebook" && (
                  <form action={toggleFacebook}>
                    <input type="hidden" name="code" value={code} />
                    <input
                      type="hidden"
                      name="hide"
                      value={data.hidden ? "0" : "1"}
                    />
                    <button>{data.hidden ? "แสดงโพสต์" : "ซ่อนโพสต์"}</button>
                  </form>
                )}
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
