import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import programs from "@/config/programs.verified.json";
import details from "@/config/programs.details.json";
import documents from "@/config/program-documents.verified.json";
import faculty from "@/config/faculty-pages.verified.json";
import people from "@/config/personnel.verified.json";
import facebook from "@/config/facebook-posts.verified.json";
import album from "@/config/facebook-album.verified.json";

let connection: DatabaseSync | undefined;
export function db() {
  if (connection) return connection;
  const file = resolve(
    /*turbopackIgnore: true*/ process.env.CMS_DATABASE || "data/faculty.sqlite",
  );
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const sql = new DatabaseSync(file);
  try {
    sql.exec(
      "PRAGMA busy_timeout=10000; PRAGMA foreign_keys=ON; BEGIN IMMEDIATE",
    );
    sql.exec(readFileSync(resolve("src/lib/cms/schema.sql"), "utf8"));
    if (!sql.prepare("SELECT 1 FROM content LIMIT 1").get()) {
      const insert = sql.prepare(
        "INSERT INTO content(section,code,payload) VALUES(?,?,?)",
      );
      function add(section: string, code: string | number, payload: unknown) {
        insert.run(section, String(code), JSON.stringify(payload));
      }
      for (const item of programs.items) add("programs", item.id, item);
      for (const [id, item] of Object.entries(details.records))
        add("details", id, item);
      for (const [id, item] of Object.entries(documents.documents))
        add("documents", id, item);
      for (const page of faculty.pages) add("pages", page.id, page);
      for (const group of people.groups) {
        add("groups", group.id, { ...group, items: [] });
        for (const person of group.items) add("people", person.id, person);
      }
      for (const item of facebook.items) add("facebook", item.id, item);
      for (const item of album.items) add("album", item.id, item);
      add("meta", "facebook", { ...facebook, items: [] });
      add("meta", "album", { ...album, items: [] });
      add("meta", "dates", {
        programs: programs.checkedAt,
        people: people.checkedAt,
        pages: faculty.checkedAt,
      });
      for (const [id, name, description] of [
        ["asset", "SCI Asset 360", "ครุภัณฑ์และทรัพย์สิน"],
        ["tqf", "TQF (มคอ.)", "เอกสารมาตรฐานหลักสูตร"],
        ["room", "Room Booking", "ห้องและพื้นที่ใช้งาน"],
        ["research", "Research", "ระบบงานวิจัย"],
        ["work", "E-Work", "ภาระงานบุคลากร"],
      ])
        add("services", id, { id, name, description });
    }
    sql.exec("COMMIT");
    connection = sql;
    return sql;
  } catch (error) {
    sql.close();
    throw error;
  }
}
export function transaction<T>(fn: (sql: DatabaseSync) => T) {
  const sql = db();
  sql.exec("BEGIN IMMEDIATE");
  try {
    const result = fn(sql);
    sql.exec("COMMIT");
    return result;
  } catch (error) {
    sql.exec("ROLLBACK");
    throw error;
  }
}
export function records(section: string) {
  return db()
    .prepare(
      "SELECT code,payload,revision FROM content WHERE section=? ORDER BY rowid",
    )
    .all(section)
    .map((row) => ({
      code: String(row.code),
      revision: Number(row.revision),
      data: JSON.parse(String(row.payload)) as Record<string, unknown>,
    }));
}
export function values(section: string) {
  return records(section).map((row) => row.data);
}
export function mapping(section: string) {
  return Object.fromEntries(
    records(section).map((row) => [row.code, row.data]),
  );
}
export function checkedAt(section: string) {
  return mapping("meta").dates[section];
}
