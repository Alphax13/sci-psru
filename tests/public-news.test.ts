import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db } from "../src/lib/cms/db";
import { publicNews } from "../src/lib/integrations/public-news";

test("public news works with an empty CMS and merges only published stories", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "public-news-"));
  process.env.CMS_DATABASE = join(folder, "test.sqlite");
  process.env.WORDPRESS_NEWS_ENABLED = "true";
  const sql = db();
  const fetchOriginal = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = fetchOriginal;
    sql.close();
    rmSync(folder, { recursive: true, force: true });
  });
  const post = {
    id: 1,
    status: "publish",
    slug: "science",
    title: { rendered: "<b>Science</b>" },
    excerpt: { protected: false, rendered: "Research" },
    date_gmt: "2026-01-01T00:00:00",
    link: "https://science.psru.ac.th/news/science/",
    _embedded: {
      "wp:term": [[{ id: 7, name: "Research", taxonomy: "category" }]],
    },
  };
  let calls = 0;
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    assert.equal(url.origin, "https://science.psru.ac.th");
    assert.equal(url.searchParams.get("status"), "publish");
    calls++;
    const posts =
      calls === 1
        ? [
            post,
            { ...post, id: 3, status: "private" },
            { ...post, id: 4, excerpt: { ...post.excerpt, protected: true } },
            { ...post, id: 5, link: "https://example.org/" },
          ]
        : [{ ...post, id: 2, date_gmt: "2024-01-01T00:00:00" }];
    return Response.json(posts, { headers: { "X-WP-TotalPages": "2" } });
  };
  const query = { page: 1, category: null, q: "" };
  const [home, research] = await Promise.all([
    publicNews(query, 24),
    publicNews({ ...query, category: 7 }),
  ]);
  assert.equal(home.news.items[0].title, "Science");
  assert.equal(research.news.pagination.totalItems, 2);
  assert.equal(home.categories.items.find((c) => c.id === 7)?.count, 2);
  const add = sql.prepare(
    "INSERT INTO articles (title,body,state,published,updated,category) VALUES('Local','Local',?,'2025-01-01','2025-01-01',7)",
  );
  add.run("published");
  add.run("draft");
  const ids = [];
  for (const page of [1, 2, 3]) {
    const { news } = await publicNews({ ...query, page }, 1);
    assert.equal(news.pagination.totalItems, 3);
    ids.push(news.items[0].id);
  }
  assert.deepEqual(ids, [-1, 1, -2]);
  assert.equal(
    (await publicNews({ ...query, q: "science" })).news.items.length,
    2,
  );
  assert.equal(calls, 2);
});
