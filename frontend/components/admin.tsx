"use client";
/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-location-assign-relative-destination -- Static admin form navigation deliberately reloads session and API state. */
import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { apiBase, mutate, useApi } from "@php/lib/api";
import { sections, sectionKey, states, fieldLabels } from "@/lib/cms/sections";
import { site } from "@/config/site";
import { Portrait } from "@/app/admin/portrait";
import {
  Plus,
  SquarePen,
  Search,
  Menu,
  LogOut,
  ExternalLink,
  LockKeyhole,
} from "lucide-react";
import Image from "next/image";
type Article = {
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
type RecordRow = {
  code: string;
  revision: number;
  data: Record<string, unknown>;
};
type ResponseData = {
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
  categories: "หมวดข่าว",
  ...Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.label])),
  audit: "ประวัติการแก้ไข",
};
export default function Admin() {
  const params = useSearchParams();
  const section = Object.hasOwn(tabs, params.get("section") || "")
    ? params.get("section")!
    : "news";
  const edit = params.get("edit");
  const q = params.get("q") || "";
  const [generation, setGeneration] = useState(0),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false),
    [open, setOpen] = useState(false);
  const {
    data,
    error: unauthorized,
    loading,
  } = useApi<ResponseData | null>(
    `/admin?section=${section}&q=${encodeURIComponent(q)}&refresh=${generation}`,
    null,
  );
  const refresh = () => setGeneration((n) => n + 1);
  async function submit(
    e: FormEvent<HTMLFormElement>,
    endpoint: string,
    after?: () => void,
  ) {
    e.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    try {
      await mutate(endpoint, new FormData(e.currentTarget));
      setMessage(endpoint === "/login" ? "" : "บันทึกเรียบร้อยแล้ว");
      if (after) after();
      else window.location.assign("/admin/?section=" + section + "&saved=1");
    } catch (e) {
      setError(e instanceof Error ? e.message : "บันทึกไม่สำเร็จ");
    } finally {
      setPending(false);
    }
  }
  const signedIn = !!data && !unauthorized;
  const brand = (
    <header className="cms-head">
      <div className="container">
        <div className="cms-brand">
          <Image src="/images/faculty-logo.png" alt="" width={56} height={56} />
          <div>
            <strong>{site.name}</strong>
            <span>{site.university}</span>
          </div>
        </div>
        <div className="cms-tools">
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
              <button disabled={pending}>เข้าสู่ระบบ</button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </section>
      </main>
    );
  const key = sectionKey(section);
  const records = key ? (data.items as RecordRow[]) : [];
  const row = records.find((r) => r.code === edit);
  const article =
    section === "news"
      ? (data.items as Article[]).find((r) => String(r.id) === edit)
      : undefined;
  return (
    <main id="main" className="cms" lang="th">
      {brand}
      <div className="container cms-grid">
        <nav className="cms-nav" aria-label="เมนูจัดการเว็บไซต์">
          <h1>ระบบจัดการเว็บไซต์</h1>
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
            {Object.entries(tabs).map(([id, label]) => (
              <a
                key={id}
                href={"/admin/?section=" + id}
                aria-current={section === id ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </div>
        </nav>
        <section>
          {(message || params.get("saved")) && (
            <p role="status">{message || "บันทึกเรียบร้อยแล้ว"}</p>
          )}
          {error && <p role="alert">บันทึกไม่สำเร็จ {error} ข้อมูลที่กรอกยังอยู่</p>}
          {section === "news" && (
            <>
              <h2>{edit ? (article ? "แก้ไขข่าว" : "เขียนข่าวใหม่") : "ข่าวสาร"}</h2>
              {edit ? (
                <form key={edit} onSubmit={(e) => submit(e, "/admin/news")}>
                  <input type="hidden" name="id" value={article?.id || ""} />
                  <input
                    type="hidden"
                    name="revision"
                    value={article?.revision || 0}
                  />
                  <label>
                    หัวข้อข่าว
                    <input
                      required
                      name="title"
                      defaultValue={article?.title || ""}
                      maxLength={300}
                    />
                  </label>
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
                    เนื้อหาข่าว
                    <textarea
                      required
                      name="body"
                      rows={14}
                      defaultValue={article?.body || ""}
                      maxLength={80000}
                    />
                  </label>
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
                        src={apiBase + "/news/" + article.id + "/image"}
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
                </form>
              ) : (
                <>
                  <div className="cms-heading">
                    <a className="cms-primary" href="/admin/?edit=new">
                      <Plus size={18} />
                      เขียนข่าว
                    </a>
                    <Filter section={section} q={q} />
                  </div>
                  <table className="cms-news">
                    <thead>
                      <tr>
                        <th scope="col">ลำดับ</th>
                        <th scope="col">ชื่อข่าว</th>
                        <th scope="col">หมวดข่าว</th>
                        <th scope="col">สถานะ</th>
                        <th scope="col">แก้ไขล่าสุด</th>
                        <th scope="col">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data.items as Article[]).map((a) => (
                        <tr key={a.id}>
                          <td>{a.id}</td>
                          <th scope="row">
                            <a href={"/admin/?edit=" + a.id}>{a.title}</a>
                          </th>
                          <td>{a.category_names?.join(" · ")}</td>
                          <td>
                            <span className="cms-state" data-state={a.state}>
                              {states[a.state]}
                            </span>
                          </td>
                          <td>
                            {a.updated_at &&
                              new Date(
                                a.updated_at.replace(" ", "T") + "Z",
                              ).toLocaleString("th-TH", {
                                timeZone: "Asia/Bangkok",
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                          </td>
                          <td>
                            <a href={"/admin/?edit=" + a.id}>
                              <SquarePen size={16} />
                              แก้ไข
                            </a>
                            {a.state === "published" && (
                              <a href={"/news/detail/?id=" + a.id}>เปิดข่าว</a>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </>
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
              {data.categories.map((c) => (
                <div key={c.id} className="cms-row">
                  {c.name}
                  <small>{c.count} ข่าวเผยแพร่</small>
                </div>
              ))}
            </>
          )}
          {key && (
            <>
              {key === "facebook" && (
                <div className="cms-row">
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
                      ? data.sync.status.result || "ยังไม่ดึงโพสต์"
                      : "ยังไม่ได้ตั้งค่า Page token"}
                  </small>
                </div>
              )}
              <h2>{sections[key].label}</h2>
              {row ? (
                <form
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
                  {sections[key].fields.map((field) => (
                    <label key={field}>
                      {fieldLabels[field]}
                      {field === "level" ? (
                        <select
                          name={field}
                          defaultValue={String(row.data[field] || "bachelor")}
                        >
                          <option value="bachelor">ปริญญาตรี</option>
                          <option value="master">ปริญญาโท</option>
                          <option value="doctoral">ปริญญาเอก</option>
                        </select>
                      ) : field === "html" || field === "details" ? (
                        <textarea
                          name={field}
                          rows={field === "html" ? 20 : 5}
                          defaultValue={
                            Array.isArray(row.data[field])
                              ? (row.data[field] as string[]).join("\n")
                              : String(row.data[field] ?? "")
                          }
                        />
                      ) : (
                        <input
                          name={field}
                          defaultValue={String(row.data[field] ?? "")}
                          type={
                            field === "year"
                              ? "number"
                              : field === "email"
                                ? "email"
                                : "text"
                          }
                        />
                      )}
                    </label>
                  ))}
                  {key === "people" && (
                    <Portrait
                      current={
                        typeof row.data.image === "string"
                          ? row.data.image
                          : null
                      }
                    />
                  )}
                  <button disabled={pending}>บันทึกการแก้ไข</button>
                  <a href={"/admin/?section=" + key}>ยกเลิก</a>
                </form>
              ) : (
                <>
                  <Filter section={section} q={q} />
                  <table>
                    <thead>
                      <tr>
                        <th>รายการ</th>
                        <th>จัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r) => (
                        <tr key={r.code}>
                          <td>
                            {String(
                              r.data.title ||
                                r.data.name ||
                                r.data.alt ||
                                r.code,
                            )}
                          </td>
                          <td>
                            <a
                              href={
                                "/admin/?section=" +
                                key +
                                "&edit=" +
                                encodeURIComponent(r.code)
                              }
                            >
                              แก้ไข
                            </a>
                            {key === "facebook" && (
                              <button
                                onClick={async () => {
                                  try {
                                    await mutate(
                                      "/admin/facebook/" +
                                        r.code +
                                        "/visibility",
                                      { hidden: !r.data.hidden },
                                    );
                                    refresh();
                                  } catch (e) {
                                    setError(String(e));
                                  }
                                }}
                              >
                                {r.data.hidden ? "แสดง" : "ซ่อน"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </>
          )}
          {section === "audit" && (
            <>
              <h2>การแก้ไขล่าสุด</h2>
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
function Filter({ section, q }: { section: string; q: string }) {
  return (
    <form action="/admin/" className="cms-filter">
      <input type="hidden" name="section" value={section} />
      <div>
        <Search size={18} />
        <input
          aria-label="ค้นหารายการ"
          name="q"
          defaultValue={q}
          placeholder={section === "news" ? "ค้นหาข่าว" : "ค้นหารายการ"}
        />
      </div>
      <button>ค้นหา</button>
    </form>
  );
}
