import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
const index = process.argv.indexOf("--database");
if (index < 0 || !process.argv[index + 1])
  throw Error(
    "Usage: npm run cms:export-php -- --database path/to/existing.sqlite (PRIVATE output; not a deployment artifact)",
  );
const db = new DatabaseSync(resolve(process.argv[index + 1]), {
  readOnly: true,
});
const outIndex = process.argv.indexOf("--output");
const output = resolve(
  outIndex >= 0
    ? process.argv[outIndex + 1]
    : "data/exports/php-migration-" + Date.now(),
);
if (existsSync(output))
  throw Error("Refusing to overwrite an existing migration directory");
mkdirSync(join(output, "media"), { recursive: true, mode: 0o700 });
const literal = (v) =>
  v === null
    ? "NULL"
    : typeof v === "number"
      ? String(v)
      : "CONVERT(0x" +
        Buffer.from(String(v), "utf8").toString("hex") +
        " USING utf8mb4)";
let sql =
  readFileSync("backend/database/schema/mysql-schema.sql", "utf8") +
  "\nSTART TRANSACTION;\n";
const insert = (table, row) => {
  sql +=
    "INSERT INTO " +
    table +
    " (" +
    Object.keys(row).join(",") +
    ") VALUES (" +
    Object.values(row).map(literal).join(",") +
    ");\n";
};
const media = (code, bytes) => {
  const path = "media/" + code + ".webp";
  writeFileSync(join(output, path), bytes, { mode: 0o600 });
  insert("faculty_media", { code, path, mime: "image/webp" });
  return "/sci-api/api/v1/media/" + code;
};
try {
  db.exec("BEGIN");
  const seed = JSON.parse(
    readFileSync("backend/database/seed-data.json", "utf8"),
  );
  insert("faculty_settings", {
    name: "baseline",
    payload: JSON.stringify(seed.state),
  });
  const portraits = new Map(
    db
      .prepare("SELECT * FROM portraits")
      .all()
      .map((r) => [String(r.code), r]),
  );
  const facebook = new Map(
    db
      .prepare("SELECT * FROM facebook_images")
      .all()
      .map((r) => [String(r.code), r]),
  );
  for (const r of db.prepare("SELECT * FROM categories ORDER BY id").all())
    insert("faculty_categories", { id: Number(r.id), name: r.name });
  for (const r of db.prepare("SELECT * FROM content").all()) {
    const payload = JSON.parse(r.payload);
    if (r.section === "people" && portraits.has(r.code))
      payload.image = media("portrait-" + r.code, portraits.get(r.code).image);
    if (r.section === "facebook" && facebook.has(r.code) && payload.image)
      payload.image.url = media(
        "facebook-" + r.code,
        facebook.get(r.code).image,
      );
    insert("faculty_content", {
      section: r.section,
      code: r.code,
      payload: JSON.stringify(payload),
      revision: Number(r.revision),
    });
  }
  for (const r of db.prepare("SELECT * FROM articles ORDER BY id").all()) {
    const path = r.image ? "media/news-" + r.id + ".webp" : null;
    if (path) writeFileSync(join(output, path), r.image, { mode: 0o600 });
    const date = (value) =>
      value
        ? new Date(value).toISOString().slice(0, 19).replace("T", " ")
        : null;
    insert("faculty_articles", {
      id: Number(r.id),
      category: Number(r.category),
      title: r.title,
      body: r.body,
      state: r.state,
      published: date(r.published),
      image_path: path,
      alt: r.alt,
      revision: Number(r.revision),
      created_at: date(r.updated),
      updated_at: date(r.updated),
    });
  }
  for (const r of db.prepare("SELECT * FROM article_categories").all())
    insert("faculty_article_categories", {
      article: Number(r.article),
      category: Number(r.category),
    });
  for (const r of db.prepare("SELECT * FROM audit ORDER BY id").all())
    insert("faculty_audit", {
      id: Number(r.id),
      action: r.action,
      target: r.target,
      at: r.at,
    });
  db.exec("COMMIT");
  sql += "COMMIT;\n";
  writeFileSync(join(output, "migration.sql"), sql, { mode: 0o600 });
  writeFileSync(
    join(output, "PRIVATE-README.txt"),
    "Contains drafts, editorial history and media. Keep private. Import migration.sql into a NEW EMPTY MySQL database instead of database-initial.sql. Upload media contents to sci-api/storage/app/private/media. Set a new PHP admin password hash; Node scrypt hashes and sessions are not migrated. Never put this export under public_html or inside the deploy ZIP.\n",
    { mode: 0o600 },
  );
  console.log(
    "Private migration written to",
    output,
    "(no sessions, login attempts, passwords or env files)",
  );
} finally {
  db.close();
}
