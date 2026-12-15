import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  getWordpressNews,
  getWordpressPage,
  getWordpressCategories,
} from "../src/lib/integrations/wordpress";
const originalFetch = globalThis.fetch;
const originalEnabled = process.env.WORDPRESS_ENABLED;
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalEnabled === undefined) delete process.env.WORDPRESS_ENABLED;
  else process.env.WORDPRESS_ENABLED = originalEnabled;
});
test("network outage returns an honest unavailable state and no fabricated content", async () => {
  globalThis.fetch = async () => {
    throw new Error("Network timeout");
  };
  const result = await getWordpressNews();
  assert.equal(result.state, "unavailable");
  assert.deepEqual(result.items, []);
  assert.equal(result.checkedAt, null);
});
test("invalid remote schema, non-JSON and denied access fail closed", async () => {
  for (const response of [
    Response.json([{ id: "bad" }]),
    new Response("<html>login</html>", {
      headers: { "content-type": "text/html" },
    }),
    new Response("", { status: 403 }),
  ]) {
    globalThis.fetch = async () => response;
    assert.equal((await getWordpressNews()).state, "unavailable");
  }
});
test("published posts are normalized with safe URLs, GMT dates and real taxonomy", async () => {
  globalThis.fetch = async (url, options) => {
    assert.equal(new URL(String(url)).hostname, "science.psru.ac.th");
    assert.equal(options?.redirect, "error");
    assert.ok(options?.signal);
    return Response.json([
      {
        id: 1,
        status: "publish",
        title: { rendered: "Test &amp; title" },
        excerpt: { rendered: "<script>bad()</script><p>Test excerpt</p>" },
        date_gmt: "2026-01-01T03:00:00",
        slug: "test",
        link: "https://science.psru.ac.th/news/test/",
        _embedded: {
          "wp:featuredmedia": [
            { source_url: "https://evil.example/image.jpg", alt_text: "" },
          ],
          "wp:term": [[{ id: 9, taxonomy: "category", name: "ข่าวกิจกรรม" }]],
        },
      },
    ]);
  };
  const result = await getWordpressNews();
  assert.equal(result.state, "cached");
  assert.equal(result.items[0].title, "Test & title");
  assert.equal(result.items[0].excerpt, "Test excerpt");
  assert.equal(result.items[0].image, null);
  assert.equal(result.items[0].date, "2026-01-01T03:00:00.000Z");
  assert.equal(result.items[0].categories[0].id, 9);
});
test("empty upstream remains empty and disabled integration never fetches", async () => {
  globalThis.fetch = async () => Response.json([]);
  const empty = await getWordpressNews();
  assert.equal(empty.state, "cached");
  assert.deepEqual(empty.items, []);
  process.env.WORDPRESS_ENABLED = "false";
  globalThis.fetch = async () => {
    throw new Error("Must not fetch");
  };
  assert.equal((await getWordpressNews()).state, "unavailable");
});

test("archive sends bounded pagination, Thai search, category and published status to one allowed host", async () => {
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    assert.equal(url.origin, "https://science.psru.ac.th");
    assert.equal(url.searchParams.get("page"), "2");
    assert.equal(url.searchParams.get("per_page"), "9");
    assert.equal(url.searchParams.get("search"), "วิทยาศาสตร์");
    assert.equal(url.searchParams.get("categories"), "8");
    assert.equal(url.searchParams.get("status"), "publish");
    return Response.json([], {
      headers: { "x-wp-total": "108", "x-wp-totalpages": "12" },
    });
  };
  const result = await getWordpressPage({
    page: 2,
    category: 8,
    q: "วิทยาศาสตร์",
  });
  assert.deepEqual(result.pagination, {
    page: 2,
    perPage: 9,
    totalItems: 108,
    totalPages: 12,
  });
  assert.equal(result.outOfRange, false);
});
test("missing or invalid count headers remain unknown instead of invented zero", async () => {
  globalThis.fetch = async () =>
    Response.json([], {
      headers: { "x-wp-total": "bad", "x-wp-totalpages": "-1" },
    });
  const result = await getWordpressPage();
  assert.equal(result.pagination.totalItems, null);
  assert.equal(result.pagination.totalPages, null);
});
test("out-of-range page is distinguished from upstream outage", async () => {
  globalThis.fetch = async () =>
    Response.json({ code: "rest_post_invalid_page_number" }, { status: 400 });
  const result = await getWordpressPage({ page: 9999 });
  assert.equal(result.outOfRange, true);
  assert.equal(result.state, "cached");
  assert.deepEqual(result.items, []);
  globalThis.fetch = async () =>
    Response.json({ code: "rest_forbidden" }, { status: 403 });
  assert.equal((await getWordpressPage()).state, "unavailable");
});
test("categories validate and sanitize taxonomy with unknown counts and graceful failure", async () => {
  globalThis.fetch = async () =>
    Response.json([
      { id: 9, name: "<b>กิจกรรม &amp; ข่าว</b>", slug: "activity" },
    ]);
  const result = await getWordpressCategories();
  assert.equal(result.items[0].name, "กิจกรรม & ข่าว");
  assert.equal(result.items[0].count, null);
  globalThis.fetch = async () => Response.json([{ id: "bad", name: "bad" }]);
  assert.equal((await getWordpressCategories()).state, "unavailable");
  process.env.WORDPRESS_ENABLED = "false";
  globalThis.fetch = async () => {
    throw new Error("Must not fetch");
  };
  assert.equal((await getWordpressCategories()).state, "unavailable");
});

test("WordPress rejects oversized/chunked JSON and misleading content types for posts and taxonomy", async () => {
  process.env.WORDPRESS_ENABLED = "true";
  const responseHeaders: HeadersInit[] = [
    { "content-type": "application/json", "content-length": "2000001" },
    { "content-type": "application/json" },
    { "content-type": "application/json-pretend" },
  ];
  for (const fetcher of [getWordpressNews, getWordpressCategories]) {
    for (const headers of responseHeaders) {
      globalThis.fetch = async () =>
        new Response(" ".repeat(2_000_001), { headers });
      const result = await fetcher();
      assert.equal(result.state, "unavailable");
      assert.deepEqual(result.items, []);
      assert.equal(result.checkedAt, null);
    }
  }
});

test("WordPress enforces response array caps before exposing content", async () => {
  process.env.WORDPRESS_ENABLED = "true";
  const post = {
    id: 1,
    status: "publish",
    title: { rendered: "Test fixture" },
    excerpt: { rendered: "" },
    date_gmt: "2026-01-01T00:00:00",
    slug: "test",
    link: "https://science.psru.ac.th/test/",
  };
  globalThis.fetch = async () =>
    Response.json(Array.from({ length: 13 }, () => post));
  assert.equal((await getWordpressNews()).state, "unavailable");
  globalThis.fetch = async () =>
    Response.json(
      Array.from({ length: 101 }, (_, i) => ({
        id: i + 1,
        name: "Fixture",
        slug: "fixture",
      })),
    );
  assert.equal((await getWordpressCategories()).state, "unavailable");
});
