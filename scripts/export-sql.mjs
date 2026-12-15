import { DatabaseSync } from "node:sqlite";
import {
  mkdirSync,
  openSync,
  writeSync,
  closeSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";

// Generate a consistent, portable SQLite script. Never copy login sessions.
const db = new DatabaseSync(process.env.CMS_DATABASE || "data/faculty.sqlite", {
  readOnly: true,
});
const folder = "data/exports";
mkdirSync(folder, { recursive: true, mode: 0o700 });
const path = join(folder, "faculty-" + Date.now() + ".sql");
const file = openSync(path, "wx", 0o600);
const literal = (value) => {
  if (value === null) return "NULL";
  if (value instanceof Uint8Array)
    return "X'" + Buffer.from(value).toString("hex") + "'";
  if (typeof value === "number") return String(value);
  return "CAST(X'" + Buffer.from(value).toString("hex") + "' AS TEXT)";
};
try {
  db.exec("BEGIN");
  writeSync(
    file,
    "PRAGMA foreign_keys=ON;\nBEGIN;\n" +
      readFileSync("src/lib/cms/schema.sql", "utf8") +
      "\n",
  );
  for (const table of [
    "categories",
    "articles",
    "article_categories",
    "content",
    "portraits",
    "facebook_images",
    "audit",
  ]) {
    if (
      !db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?")
        .get(table) &&
      ["article_categories", "portraits", "facebook_images"].includes(table)
    )
      continue;
    for (const row of db
      .prepare("SELECT * FROM " + table + " ORDER BY rowid")
      .iterate()) {
      const verb = table === "categories" ? "INSERT OR REPLACE" : "INSERT";
      writeSync(
        file,
        verb +
          " INTO " +
          table +
          " (" +
          Object.keys(row).join(",") +
          ") VALUES (" +
          Object.values(row).map(literal).join(",") +
          ");\n",
      );
    }
  }
  writeSync(file, "COMMIT;\n");
  db.exec("COMMIT");
} finally {
  closeSync(file);
  db.close();
}
const verify = new DatabaseSync(":memory:");
try {
  verify.exec(readFileSync(path, "utf8"));
  if (
    verify.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
    verify.prepare("PRAGMA foreign_key_check").get()
  )
    throw Error("SQL validation failed");
  console.log("Verified SQLite export", path);
} finally {
  verify.close();
}
