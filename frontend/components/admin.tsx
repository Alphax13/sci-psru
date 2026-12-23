"use client";
/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-location-assign-relative-destination -- Static admin form navigation deliberately reloads session and API state. */
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { apiBase, LoginThrottle, mutate, useApi } from "@php/lib/api";
import { sections, sectionKey, states, fieldLabels } from "@/lib/cms/sections";
import { site } from "@/config/site";
import { DownloadAdmin } from "@/features/faculty/download-admin";
import initial from "../data/site.json";
import type { Change } from "@/features/faculty/downloads";
import { Portrait } from "@/app/admin/portrait";
import {
  Download,
  Newspaper,
  Tags,
  FileText,
  Users,
  GraduationCap,
  Layers,
  MessagesSquare,
  Images,
  History,
  Search,
  Menu,
  LogOut,
  ExternalLink,
  LockKeyhole,
} from "lucide-react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { RecordLibrary } from "./record-library";
import { Remove, ExtraFields } from "./manage-actions";
import { Dashboard } from "./news-dashboard";
import { ProgramForm, ProgramList } from "./programs-admin";
import { PeopleAdmin, PersonContext, RoleFields } from "./people-admin";
const NewsEditor = dynamic(() => import("./news-editor"), {
  ssr: false,
  loading: () => <p>กำลังโหลดตัวแก้ไข…</p>,
});
const icons: Record<string, typeof Newspaper> = {
  news: Newspaper,
  categories: Tags,
  downloads: Download,
  pages: FileText,
  people: Users,
  programs: GraduationCap,
  services: Layers,
  facebook: MessagesSquare,
  album: Images,
  audit: History,
};
export type Article = {
  versions?: Record<string, { title: string; html: string }>;
  thumbnail?: string;
  excerpt?: string;
  id: number;
  title: string;
  body: string;
  category: number;
  state: keyof typeof states;
  revision: number;
  alt: string;
  photo: boolean;
  extra: number[];
  category_names: string[];
  updated_at: string;
};
export type RecordRow = {
  code: string;
  revision: number;
  data: Record<string, unknown>;
};
type ResponseData = {
  notice?: string;
  items: (
    | Article
    | RecordRow
    | { id: number; name: string; count: number }
    | { id: number; target: string; action: string; at: string }
  )[];
  categories: { id: number; name: string; count: number }[];
  sync?: {
    enabled: boolean;
    status: { result?: string; count?: number; missing?: number };
  };
};
const tabs = {
  news: "ข่าวสาร",
  downloads: "ไฟล์ดาวน์โหลด",
  categories: "หมวดข่าว",
  ...Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.label])),
  services: "บริการดิจิทัล",
  audit: "ประวัติการแก้ไข",
};
export default function Admin() {
  const params = useSearchParams();
  const section = Object.hasOwn(tabs, params.get("section") || "")
    ? params.get("section")!
    : "news";
  const edit = params.get("edit");
  const q = params.get("q") || "";
  const listParams = new URLSearchParams({ section });
  if (section === "people" || section === "programs") {
    for (const field of ["group", "part", "subject", "q", "level"]) {
      const value = params.get(field);
      if (value) listParams.set(field, value);
    }
  }
  const listUrl = "/admin/?" + listParams.toString();
  const [generation, setGeneration] = useState(0),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false),
    [open, setOpen] = useState(false);
  const { data, status, loading } = useApi<ResponseData | null>(
    `/admin?section=${section}&edit=${encodeURIComponent(edit || "")}&q=${encodeURIComponent(["news", "people", "programs", "album", "facebook", "services", "pages"].includes(section) ? "" : q)}&refresh=${generation}`,
    null,
  );
  const [wait, setWait] = useState(0);
  const [retryAt, setRetryAt] = useState(0);
  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setWait(left);
      if (!left) {
        window.clearInterval(timer);
        setError("");
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);
  const refresh = () => setGeneration((n) => n + 1);
  async function submit(
    e: FormEvent<HTMLFormElement>,
    endpoint: string,
    after?: () => void,
  ) {
    e.preventDefault();
    if (pending || (endpoint === "/login" && wait)) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      await mutate(endpoint, new FormData(e.currentTarget));
      setMessage(endpoint === "/login" ? "" : "บันทึกเรียบร้อยแล้ว");
      if (after) after();
      else window.location.assign(listUrl + "&saved=1");
    } catch (e) {
      if (e instanceof LoginThrottle && e.seconds) {
        setWait(e.seconds);
        setRetryAt(Date.now() + e.seconds * 1000);
      }
      setError(e instanceof Error ? e.message : "บันทึกไม่สำเร็จ");
    } finally {
      setPending(false);
    }
  }
  const signedIn = !!data && status === 200;
  const brand = (
    <header className="cms-head">
      <div className="container">
        <div className="cms-brand">
          <Image src="/images/faculty-logo.png" alt="" width={56} height={56} />
          <div>
            <strong>{signedIn ? "SCI PSRU" : site.name}</strong>
            <span>{signedIn ? "ระบบจัดการเว็บไซต์" : site.university}</span>
          </div>
        </div>
        {signedIn && (
          <form className="desk-search" action="/admin/">
            <Search size={17} />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="ค้นหาข่าวในระบบ"
              aria-label="ค้นหาข่าวในระบบ"
            />
          </form>
        )}
        <div className="cms-tools">
          {signedIn && <strong>ผู้ดูแลระบบ</strong>}
          <a href="/">
            <ExternalLink size={17} />
            ดูเว็บไซต์
          </a>
          {signedIn && (
            <button
              onClick={async () => {
                await mutate("/logout", {});
                refresh();
              }}
            >
              <LogOut size={17} />
              ออกจากระบบ
            </button>
          )}
        </div>
      </div>
    </header>
  );
  if (!signedIn)
    return (
      <main id="main" className="cms" lang="th">
        {brand}
        <section className="cms-login">
          <LockKeyhole size={28} />
          <h1>ระบบจัดการเว็บไซต์</h1>
          <p>สำหรับผู้ดูแลเว็บไซต์คณะวิทยาศาสตร์และเทคโนโลยี</p>
          {loading ? (
            <p role="status">กำลังตรวจสอบเซสชัน…</p>
          ) : status !== 401 ? (
            <form
              onSubmit={(event) =>
                submit(event, "/logout", () => window.location.reload())
              }
            >
              <p role="alert">
                โหลดข้อมูลหลังบ้านไม่ได้ กรุณาตรวจสอบการเชื่อมต่อเซิร์ฟเวอร์และฐานข้อมูล
                แล้วลองโหลดอีกครั้ง
              </p>
              <button type="button" disabled={pending} onClick={refresh}>
                โหลดข้อมูลอีกครั้ง
              </button>
              <button disabled={pending}>ออกจากระบบ</button>
            </form>
          ) : (
            <form onSubmit={(e) => submit(e, "/login", refresh)}>
              <label>
                รหัสผ่านผู้ดูแล
                <input
                  required
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  maxLength={256}
                />
              </label>
              <button disabled={pending || wait > 0}>
                {wait > 0 ? `ลองอีกครั้งใน ${wait} วินาที` : "เข้าสู่ระบบ"}
              </button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </section>
      </main>
    );
  const key = sectionKey(section);
  const records = key ? (data.items as RecordRow[]) : [];
  const row: RecordRow | undefined =
    edit === "new" && key
      ? {
          code: "new",
          revision: 0,
          data: { group: "executive", level: "bachelor", details: [] },
        }
      : records.find((r) => r.code === edit);
  const names: Record<string, string> = {
    people: "บุคลากร",
    pages: "หน้าคณะ",
    services: "บริการ",
    programs: "หลักสูตร",
    album: "ภาพกิจกรรม",
    facebook: "โพสต์ Facebook",
  };
  const article =
    section === "news"
      ? (data.items as Article[]).find((r) => String(r.id) === edit)
      : undefined;
  return (
    <main id="main" className="cms desk" lang="th">
      {brand}
      <div className="container cms-grid">
        <nav className="cms-nav" aria-label="เมนูจัดการเว็บไซต์">
          <h1>เมนูหลัก</h1>
          <button
            className="cms-menu"
            aria-expanded={open}
            aria-controls="cms-navigation"
            onClick={() => setOpen(!open)}
          >
            <Menu size={19} />
            เมนูจัดการ
          </button>
          <div
            id="cms-navigation"
            style={open ? { display: "flex" } : undefined}
          >
            {Object.entries(tabs).map(([id, label]) => {
              const Icon = icons[id];
              return (
                <div key={id}>
                  {id === "pages" ? (
                    <small>ข้อมูลคณะ</small>
                  ) : id === "facebook" ? (
                    <small>สื่อและกิจกรรม</small>
                  ) : id === "audit" ? (
                    <small>ระบบ</small>
                  ) : null}
                  <a
                    key={id}
                    href={"/admin/?section=" + id}
                    aria-current={section === id ? "page" : undefined}
                  >
                    <Icon size={18} />
                    {label}
                  </a>
                </div>
              );
            })}
          </div>
        </nav>
        <section className={section === "news" && !edit ? "desk-overview" : ""}>
          {params.get("removed") && <p role="status">ลบรายการเรียบร้อยแล้ว</p>}
          {(message || params.get("saved")) && (
            <p role="status">{message || "บันทึกเรียบร้อยแล้ว"}</p>
          )}
          {error && <p role="alert">บันทึกไม่สำเร็จ {error} ข้อมูลที่กรอกยังอยู่</p>}
          {section === "news" && (
            <>
              {edit && <h2>{article ? "แก้ไขข่าว" : "เขียนข่าวใหม่"}</h2>}
              {edit && edit !== "new" && !article ? (
                <p role="alert">ไม่พบข่าวที่แก้ไขได้</p>
              ) : article && article.id < 0 ? (
                <form
                  key={edit}
                  onSubmit={(e) => submit(e, "/admin/wordpress/" + article.id)}
                >
                  <p>แก้ไขเฉพาะชื่อและคำโปรยบนเว็บคณะ เนื้อหาฉบับเต็มมาจาก WordPress</p>
                  <input
                    type="hidden"
                    name="revision"
                    value={article.revision}
                  />
                  <label>
                    หัวข้อข่าว
                    <input
                      name="title"
                      required
                      maxLength={500}
                      defaultValue={article.title}
                    />
                  </label>
                  <label>
                    คำโปรย
                    <textarea
                      rows={6}
                      name="excerpt"
                      maxLength={6000}
                      defaultValue={article.excerpt}
                    />
                  </label>
                  <button disabled={pending}>บันทึกการแก้ไข</button>
                  <a href={listUrl}>ยกเลิก</a>
                </form>
              ) : edit ? (
                <form
                  className="desk-form"
                  key={edit}
                  onSubmit={(e) => submit(e, "/admin/news")}
                >
                  <input type="hidden" name="id" value={article?.id || ""} />
                  <input
                    type="hidden"
                    name="revision"
                    value={article?.revision || 0}
                  />
                  <NewsEditor article={article} />
                  <div className="desk-options">
                    <label>
                      หมวดข่าวหลัก
                      <select
                        name="category"
                        defaultValue={article?.category || 8}
                      >
                        {data.categories.map((c) => (
                          <option value={c.id} key={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <fieldset className="cms-extra">
                      <legend>หมวดเพิ่มเติม (เลือกได้หลายหมวด)</legend>
                      {data.categories.map((c) => (
                        <label key={c.id}>
                          <input
                            type="checkbox"
                            name="extra[]"
                            value={c.id}
                            defaultChecked={article?.extra.includes(c.id)}
                          />
                          {c.name}
                        </label>
                      ))}
                    </fieldset>

                    <label>
                      ภาพปก
                      <input
                        type="file"
                        name="photo"
                        accept="image/jpeg,image/png,image/webp"
                      />
                    </label>
                    {article?.photo && (
                      <>
                        <Image
                          unoptimized
                          width={400}
                          height={240}
                          src={apiBase + "/admin/news/" + article.id + "/image"}
                          alt={article.alt}
                        />
                        <label>
                          <input type="checkbox" name="remove" value="1" />
                          ลบภาพปก
                        </label>
                      </>
                    )}
                    <label>
                      คำอธิบายภาพ
                      <input
                        name="alt"
                        defaultValue={article?.alt || ""}
                        maxLength={300}
                      />
                    </label>
                    <label>
                      สถานะ
                      <select
                        name="state"
                        defaultValue={article?.state || "draft"}
                      >
                        {Object.entries(states).map(([id, label]) => (
                          <option value={id} key={id}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button disabled={pending}>บันทึกข่าว</button>
                    <a href="/admin/">ยกเลิก</a>
                  </div>
                </form>
              ) : (
                <Dashboard
                  items={data.items as Article[]}
                  q={q}
                  notice={data.notice}
                />
              )}
            </>
          )}
          {section === "downloads" && (
            <DownloadAdmin
              documents={
                initial.pages.pages.find((p) => p.path === "/downloads")
                  ?.documents || []
              }
              changes={data.items as unknown as Change[]}
              base={apiBase + "/downloads"}
              save={(body) => mutate("/admin/downloads", body)}
            />
          )}
          {section === "categories" && (
            <>
              <h2>หมวดข่าว</h2>
              <form onSubmit={(e) => submit(e, "/admin/categories")}>
                <label>
                  ชื่อหมวดใหม่
                  <input required name="name" maxLength={80} />
                </label>
                <button disabled={pending}>เพิ่มหมวด</button>
              </form>
              {(data.items as ResponseData["categories"]).map((c) => (
                <div key={c.id} className="record-category">
                  {edit === String(c.id) ? (
                    <form onSubmit={(e) => submit(e, "/admin/categories")}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="previous" value={c.name} />
                      <label>
                        ชื่อหมวด
                        <input
                          required
                          name="name"
                          maxLength={80}
                          defaultValue={c.name}
                        />
                      </label>
                      <button disabled={pending}>บันทึก</button>
                      <a href={listUrl}>ยกเลิก</a>
                    </form>
                  ) : (
                    <>
                      <strong>{c.name}</strong>
                      <small>
                        {!data.categories.some((local) => local.id === c.id) &&
                          "WordPress · "}
                        {c.count} ข่าวเผยแพร่
                      </small>
                      <a href={listUrl + "&edit=" + c.id}>แก้ไข</a>
                      <Remove
                        section="categories"
                        code={c.id}
                        revision={0}
                        label={c.name}
                      />
                    </>
                  )}
                </div>
              ))}
            </>
          )}
          {key && (
            <>
              {key === "facebook" && !row && (
                <div className="library-sync">
                  <button
                    disabled={pending || !data.sync?.enabled}
                    onClick={async () => {
                      setPending(true);
                      try {
                        const result = await mutate("/admin/facebook/sync", {});
                        setMessage("ผลการดึงโพสต์: " + result.result);
                        refresh();
                      } catch (e) {
                        setError(String(e));
                      } finally {
                        setPending(false);
                      }
                    }}
                  >
                    ดึงโพสต์ทันที
                  </button>
                  <small>
                    {data.sync?.enabled
                      ? (
                          {
                            success: "ดึงโพสต์สำเร็จ",
                            empty: "ไม่พบโพสต์ใหม่",
                            error: "ดึงโพสต์ไม่สำเร็จ",
                          } as Record<string, string>
                        )[data.sync.status.result || ""] || "ยังไม่ดึงโพสต์"
                      : "ยังไม่ได้ตั้งค่า Page token"}
                  </small>
                </div>
              )}
              <div className="record-heading">
                <h2>
                  {row
                    ? (edit === "new" ? "เพิ่ม" : "แก้ไข") + names[key]
                    : key === "services"
                      ? "บริการดิจิทัล"
                      : sections[key].label}
                </h2>
                {!row && (
                  <a
                    className="cms-primary"
                    href={"/admin/?section=" + key + "&edit=new"}
                  >
                    + เพิ่ม{names[key]}
                  </a>
                )}
              </div>
              {edit && !row && (
                <p role="alert">ไม่พบรายการนี้ กรุณาเลือกรายการอีกครั้ง</p>
              )}
              {row ? (
                <form
                  className="record-form"
                  key={row.code}
                  onSubmit={(e) =>
                    submit(
                      e,
                      "/admin/content/" +
                        key +
                        "/" +
                        encodeURIComponent(row.code),
                    )
                  }
                >
                  <input type="hidden" name="revision" value={row.revision} />
                  {key === "people" && edit !== "new" && (
                    <PersonContext row={row} />
                  )}
                  {key === "programs" ? (
                    <ProgramForm row={row} />
                  ) : (
                    sections[key].fields.map((field) =>
                      field === "details" ? (
                        <RoleFields key={field} row={row} />
                      ) : (
                        <label key={field}>
                          {key === "facebook" && field === "title"
                            ? "ข้อความโพสต์"
                            : fieldLabels[field]}
                          {field === "html" ||
                          (key === "facebook" && field === "title") ? (
                            <textarea
                              name={field}
                              rows={key === "facebook" ? 8 : 20}
                              defaultValue={String(row.data[field] ?? "")}
                            />
                          ) : (
                            <input
                              name={field}
                              required={field !== "email"}
                              type={field === "email" ? "email" : "text"}
                              defaultValue={String(row.data[field] ?? "")}
                            />
                          )}
                        </label>
                      ),
                    )
                  )}
                  {key === "people" && (
                    <Portrait
                      current={
                        typeof row.data.image === "string"
                          ? row.data.image
                          : null
                      }
                    />
                  )}
                  {key === "album" && row.data.url ? (
                    <Image
                      className="current-photo"
                      alt={String(row.data.alt)}
                      src={String(row.data.url)}
                      width={320}
                      height={230}
                      unoptimized
                    />
                  ) : null}
                  <ExtraFields row={row} section={key} />
                  <button disabled={pending}>
                    {edit === "new" ? "บันทึกรายการ" : "บันทึกการแก้ไข"}
                  </button>
                  <a href={listUrl}>ยกเลิก</a>
                </form>
              ) : key === "programs" ? (
                <ProgramList rows={records} initial={listParams} />
              ) : key === "people" ? (
                <PeopleAdmin rows={records} initial={listParams} />
              ) : (
                <RecordLibrary
                  key={section}
                  section={section}
                  rows={records}
                  initial={q}
                  refresh={refresh}
                />
              )}
            </>
          )}
          {section === "audit" && (
            <>
              <h2>การแก้ไขล่าสุด</h2>
              <p>ประวัติระบบบันทึกอัตโนมัติ อ่านได้อย่างเดียวเพื่อใช้ตรวจสอบย้อนหลัง</p>
              {(
                data.items as {
                  id: number;
                  target: string;
                  action: string;
                  at: string;
                }[]
              ).map((a) => (
                <div className="cms-row" key={a.id}>
                  <span>
                    {a.target} · {a.action}
                  </span>
                  <small>{a.at}</small>
                </div>
              ))}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
