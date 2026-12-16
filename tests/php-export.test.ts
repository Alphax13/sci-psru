import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
test("PHP migration export is read-only, keeps drafts/media and excludes sessions", () => {
  const folder = mkdtempSync(join(tmpdir(), "php-migration-"));
  const file = join(folder, "source.sqlite");
  const output = join(folder, "export");
  const db = new DatabaseSync(file);
  try {
    db.exec(readFileSync("src/lib/cms/schema.sql", "utf8"));
    db.prepare(
      "INSERT INTO articles(id,category,title,body,state,published,updated,image,alt) VALUES (1,8,?,?,?,'2026-01-01','2026-01-01',?,'fixture')",
    ).run(
      "Draft fixture",
      "Private draft body",
      "draft",
      Buffer.from("image fixture"),
    );
    db.prepare("INSERT INTO sessions VALUES(?,123,?)").run(
      "private-session-token",
      "private-owner",
    );
    db.prepare(
      "INSERT INTO content(section,code,payload) VALUES('people','executive-7',?)",
    ).run(
      JSON.stringify({
        id: "executive-7",
        name: "Fixture",
        image: "/personnel/photo/executive-7/1",
      }),
    );
    db.prepare("INSERT INTO portraits VALUES('executive-7',1,?)").run(
      Buffer.from("portrait fixture"),
    );
    const result = spawnSync(
      process.execPath,
      ["scripts/export-php-data.mjs", "--database", file, "--output", output],
      { encoding: "utf8" },
    );
    assert.equal(result.status, 0, result.stderr);
    const sql = readFileSync(join(output, "migration.sql"), "utf8");
    assert.ok(sql.includes(Buffer.from("Private draft body").toString("hex")));
    assert.ok(sql.includes("faculty_articles"));
    assert.ok(
      !sql.includes(Buffer.from("private-session-token").toString("hex")),
    );
    assert.equal(
      readFileSync(join(output, "media/news-1.webp"), "utf8"),
      "image fixture",
    );
    assert.equal(
      readFileSync(join(output, "media/portrait-executive-7.webp"), "utf8"),
      "portrait fixture",
    );
    assert.equal(db.prepare("SELECT count(*) AS n FROM sessions").get()?.n, 1);
    assert.equal(
      db.prepare("SELECT state FROM articles WHERE id=1").get()?.state,
      "draft",
    );
  } finally {
    db.close();
    rmSync(folder, { recursive: true, force: true });
  }
});
