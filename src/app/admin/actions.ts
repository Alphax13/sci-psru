"use server";
import sharp from "sharp";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorized, signIn, signOut } from "@/lib/cms/auth";
import { transaction } from "@/lib/cms/db";
import { sectionKey, sections } from "@/lib/cms/sections";
import { sanitizeFacultyContent } from "@/lib/validation/faculty-content";
import { syncFacebook } from "@/lib/integrations/facebook-sync";

const field = (data: FormData, key: string) =>
  String(data.get(key) ?? "").trim();
const required = (value: string, max: number) =>
  z.string().min(1).max(max).parse(value);
export async function login(data: FormData) {
  const ok = await signIn(String(data.get("password") ?? ""));
  redirect(ok ? "/admin" : "/admin?error=login");
}
export async function logout() {
  await signOut();
  redirect("/admin");
}
async function guard() {
  if (!(await authorized())) redirect("/admin");
}
export async function refreshFacebook() {
  await guard();
  await syncFacebook(true);
  revalidatePath("/");
  redirect("/admin?section=facebook");
}
export async function toggleFacebook(data: FormData) {
  await guard();
  const code = field(data, "code");
  const hidden = field(data, "hide") === "1";
  transaction((sql) => {
    const result = sql
      .prepare(
        "UPDATE content SET payload=json_set(payload,'$.hidden',json(?)),revision=revision+1 WHERE section='facebook' AND code=?",
      )
      .run(JSON.stringify(hidden), code);
    if (result.changes)
      sql
        .prepare("INSERT INTO audit(action,target) VALUES(?,?)")
        .run(hidden ? "hide" : "show", "facebook/" + code);
  });
  finish("facebook");
}
function finish(section: string): never {
  revalidatePath("/", "layout");
  redirect("/admin?section=" + section + "&saved=1");
}
async function processPhoto(file: FormDataEntryValue | null, portrait = false) {
  if (!file || typeof file === "string" || !file.size) return null;
  if (file.size > 4000000) throw Error();
  const input = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 24000000,
  });
  const meta = await input.metadata();
  if (!["jpeg", "png", "webp"].includes(meta.format) || Number(meta.pages) > 1)
    throw Error();
  return input
    .rotate()
    .resize(portrait ? 720 : 1600, portrait ? 960 : 1600, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 84 })
    .toBuffer();
}
export async function saveArticle(data: FormData) {
  await guard();
  const id = Number(field(data, "id"));
  const revision = Number(field(data, "revision"));
  try {
    const title = required(field(data, "title"), 300),
      body = required(field(data, "body"), 80000);
    const category = z.coerce
      .number()
      .int()
      .positive()
      .parse(field(data, "category"));
    const extra = new Set(
      z
        .array(z.coerce.number().int().positive())
        .max(100)
        .parse(data.getAll("extra")),
    );
    extra.delete(category);
    const state = z
      .enum(["draft", "published", "archived"])
      .parse(field(data, "state"));
    const photo = await processPhoto(data.get("photo"));
    const alt = z.string().max(300).parse(field(data, "alt"));
    const remove = data.has("remove");
    const now = new Date().toISOString();
    transaction((sql) => {
      const old = id
        ? sql
            .prepare(
              "SELECT published,image IS NOT NULL AS photo FROM articles WHERE id=? AND revision=?",
            )
            .get(id, revision)
        : null;
      if (id && !old) throw Error();
      if ((photo || (old?.photo && !remove)) && !alt) throw Error();
      const published =
        state === "published"
          ? (old?.published ?? now)
          : (old?.published ?? null);
      const args = [title, body, category, state, published, now, alt];
      const target =
        id ||
        sql
          .prepare(
            "INSERT INTO articles(title,body,category,state,published,updated,alt,image) VALUES (?,?,?,?,?,?,?,?)",
          )
          .run(...args, photo).lastInsertRowid;
      if (id)
        sql
          .prepare(
            "UPDATE articles SET title=?,body=?,category=?,state=?,published=?,updated=?,alt=?,image=CASE WHEN ? THEN ? ELSE image END,revision=revision+1 WHERE id=?",
          )
          .run(...args, Number(!!photo || remove), photo, id);
      sql.prepare("DELETE FROM article_categories WHERE article=?").run(target);
      const associate = sql.prepare(
        "INSERT INTO article_categories(article,category) VALUES(?,?)",
      );
      for (const other of extra) associate.run(target, other);
      sql
        .prepare("INSERT INTO audit(action,target) VALUES(?,?)")
        .run(state, "news/" + target);
    });
  } catch {
    return "บันทึกไม่สำเร็จ ข้อมูลที่กรอกยังอยู่ โปรดตรวจภาพและคำอธิบาย หากมีผู้แก้ไขข่าวนี้แล้ว ให้คัดลอกข้อความก่อนเปิดรายการล่าสุด";
  }
  return finish("news");
}
export async function submitArticle(data: FormData) {
  await saveArticle(data);
  redirect("/admin?error=save&edit=" + (Number(field(data, "id")) || "new"));
}
export async function saveCategory(data: FormData) {
  await guard();
  try {
    const name = required(field(data, "name"), 80);
    transaction((sql) => {
      sql.prepare("INSERT INTO categories(name) VALUES(?)").run(name);
      sql
        .prepare("INSERT INTO audit(action,target) VALUES('create','category')")
        .run();
    });
  } catch {
    redirect("/admin?section=categories&error=save");
  }
  finish("categories");
}
export async function saveRecord(data: FormData) {
  await guard();
  const section = sectionKey(field(data, "section"));
  if (!section) redirect("/admin");
  const code = field(data, "code");
  try {
    const portrait =
      section === "people"
        ? await processPhoto(data.get("portrait"), true)
        : null;
    transaction((sql) => {
      const row = sql
        .prepare(
          "SELECT payload FROM content WHERE section=? AND code=? AND revision=?",
        )
        .get(section, code, Number(field(data, "revision")));
      if (!row) throw Error();
      const updated = JSON.parse(String(row.payload));
      if (section === "facebook") updated.customTitle = true;
      if (section === "people") {
        if (portrait) {
          const version = Number(field(data, "revision")) + 1;
          sql
            .prepare(
              "INSERT INTO portraits(code,version,image) VALUES(?,?,?) ON CONFLICT(code) DO UPDATE SET version=excluded.version,image=excluded.image",
            )
            .run(code, version, portrait);
          updated.image = "/personnel/photo/" + code + "/" + version;
        } else if (data.has("removePortrait")) {
          sql.prepare("DELETE FROM portraits WHERE code=?").run(code);
          updated.image = null;
        }
      }
      for (const key of sections[section].fields) {
        const value = field(data, key);
        switch (key) {
          case "html":
            updated.html = sanitizeFacultyContent(
              z.string().max(900000).parse(value),
            );
            break;
          case "year":
            updated.year = z.coerce
              .number()
              .int()
              .min(2400)
              .max(2700)
              .parse(value);
            break;
          case "level":
            updated.level = z
              .enum(["bachelor", "master", "doctoral"])
              .parse(value);
            break;
          case "email":
            updated.email = value ? z.email().parse(value) : null;
            break;
          case "details":
            updated.details = z
              .array(z.string().max(1000))
              .max(20)
              .parse(value.split(/\r?\n/).filter(Boolean));
            break;
          default:
            updated[key] = required(value, section === "facebook" ? 1500 : 200);
        }
      }
      sql
        .prepare(
          "UPDATE content SET payload=?,revision=revision+1 WHERE section=? AND code=?",
        )
        .run(JSON.stringify(updated), section, code);
      sql
        .prepare("INSERT INTO audit(action,target) VALUES('edit',?)")
        .run(section + "/" + code);
    });
  } catch {
    redirect(
      "/admin?error=save&section=" +
        section +
        "&edit=" +
        encodeURIComponent(code),
    );
  }
  finish(section);
}
