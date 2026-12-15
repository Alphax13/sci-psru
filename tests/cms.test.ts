import test from "node:test";
import assert from "node:assert/strict";
import { db, transaction } from "../src/lib/cms/db";
import { categories, newsPage } from "../src/lib/cms/news";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("SQL archive isolates drafts, filters, paginates and rolls back invalid writes", (t) => {
  const folder = mkdtempSync(join(tmpdir(), "cms-sql-"));
  process.env.CMS_DATABASE = join(folder, "test.sqlite");
  const sql = db();
  t.after(() => {
    sql.close();
    rmSync(folder, { recursive: true, force: true });
  });
  const query = { category: null, page: 1, q: "" };
  assert.equal(newsPage(query).items.length, 0);
  const add = sql.prepare(
    "INSERT INTO articles (title,body,state,published,updated,category) VALUES(?,?,?,'2026-01-01','2026-01-01',?)",
  );
  for (let n = 0; n < 11; n++)
    add.run("ข่าว" + n, "ทดสอบ", "published", n === 1 ? 7 : 8);
  for (const state of ["draft", "archived"])
    add.run("private", "secret", state, 7);
  assert.equal(newsPage({ ...query, page: 2 }).items.length, 2);
  assert.equal(newsPage({ ...query, q: "secret" }).items.length, 0);
  assert.equal(newsPage({ ...query, q: "ทดสอบ", category: 7 }).items.length, 1);
  assert.equal(categories().items.find((c) => c.id === 7)?.count, 1);
  assert.throws(() =>
    transaction(() => {
      add.run("rollback", "body", "published", 7);
      add.run("invalid", "body", "published", 9999);
    }),
  );
  assert.equal(newsPage(query).pagination.totalItems, 11);
});
