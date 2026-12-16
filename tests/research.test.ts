import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  parsePublicResearchHtml,
  researchDetailUrl,
} from "../src/features/research/public-html";
import {
  parseResearchQuery,
  researchHref,
} from "../src/features/research/query";
import {
  getResearchPage,
  getResearchNews,
} from "../src/lib/integrations/research";
import {
  researchFixture,
  researchEmpty,
  researchStreamed,
  researchForm,
  fixtureId,
} from "./fixtures/research";
const query = { q: "", year: "", index: "", page: 1 };
const originalFetch = globalThis.fetch;
const enabled = process.env.RESEARCH_ENABLED;
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (enabled === undefined) delete process.env.RESEARCH_ENABLED;
  else process.env.RESEARCH_ENABLED = enabled;
});
test("public research parser normalizes only allowed list metadata and original links", () => {
  const result = parsePublicResearchHtml(researchFixture, query);
  assert.deepEqual(result.items, [
    {
      id: fixtureId,
      title: "Fixture research & science",
      year: 2026,
      indexLabel: "TCI กลุ่ม 1",
      journal: "Fixture Journal",
      url: `https://sci-tech-research-portal.vercel.app/research/${fixtureId}`,
    },
  ]);
  assert.deepEqual(result.pages, [1, 2]);
  assert.deepEqual(result.filters.years, [2026, 2025]);
  assert.equal(JSON.stringify(result).includes("Student Secret"), false);
  assert.equal(JSON.stringify(result).includes("private@example"), false);
});
test("streamed div/SVG fragments are restored without executing remote JavaScript", () => {
  const result = parsePublicResearchHtml(researchStreamed, query);
  assert.equal(result.items[0].title, "Streamed fixture");
  assert.equal(result.items[0].year, 2026);
  assert.equal("researchFixtureExecuted" in globalThis, false);
});
test("parser distinguishes verified empty results and page range from changed/login markup", () => {
  assert.equal(parsePublicResearchHtml(researchEmpty, query).items.length, 0);
  assert.equal(
    parsePublicResearchHtml(researchEmpty, { ...query, page: 9999 }).outOfRange,
    true,
  );
  assert.throws(() =>
    parsePublicResearchHtml(
      '<form action="/admin/login">Sign in</form>',
      query,
    ),
  );
  assert.throws(() => parsePublicResearchHtml(researchForm, query));
});
test("hidden records, offsite URLs and unapproved fields never become research cards", () => {
  const hidden =
    researchFixture.replace(
      `<a href="/research/${fixtureId}">`,
      `<a hidden href="/research/${fixtureId}">`,
    ) + "<h3>ไม่พบผลงานวิจัย</h3>";
  assert.equal(parsePublicResearchHtml(hidden, query).items.length, 0);
  for (const value of [
    "javascript:alert(1)",
    "https://evil.example/research/" + fixtureId,
    "https://sci-tech-research-portal.vercel.app.evil.example/research/" +
      fixtureId,
    `https://user:pass@sci-tech-research-portal.vercel.app/research/${fixtureId}`,
    `/research/${fixtureId}?private=1`,
    "/admin/login",
  ])
    assert.equal(researchDetailUrl(value), null);
});
test("query restricts years/index codes/page and safely preserves Thai filters in URLs", () => {
  assert.deepEqual(
    parseResearchQuery({
      q: "  วิทยาศาสตร์\n & เทคโนโลยี ",
      year: "2026",
      index: "TCI1",
      page: "2",
    }),
    { q: "วิทยาศาสตร์ & เทคโนโลยี", year: "2026", index: "TCI1", page: 2 },
  );
  assert.equal(
    parseResearchQuery({
      q: "x".repeat(200),
      index: "unknown",
      year: "bad",
      page: "10000",
    }).q.length,
    120,
  );
  assert.equal(parseResearchQuery({ page: "-1" }).page, 1);
  assert.equal(parseResearchQuery({ index: "unknown" }).index, "");
  const url = new URL(
    researchHref(
      { ...query, q: "วิจัย & สิ่งแวดล้อม", year: "2026", index: "TCI1" },
      { page: 2 },
    ),
    "https://local.example",
  );
  assert.equal(url.searchParams.get("q"), "วิจัย & สิ่งแวดล้อม");
  assert.equal(url.searchParams.get("index"), "TCI1");
  assert.equal(url.searchParams.get("page"), "2");
});
test("research adapter sends only bounded audited GET filters to the fixed public path", async () => {
  globalThis.fetch = async (input, options) => {
    const url = new URL(String(input));
    assert.equal(url.origin, "https://sci-tech-research-portal.vercel.app");
    assert.equal(url.pathname, "/research");
    assert.equal(url.searchParams.get("year"), "2026");
    assert.equal(url.searchParams.get("index"), "TCI1");
    assert.equal(options?.redirect, "error");
    assert.ok(options?.signal);
    return new Response(researchFixture, {
      headers: { "content-type": "text/html;charset=utf-8" },
    });
  };
  const result = await getResearchPage({
    ...query,
    year: "2026",
    index: "TCI1",
  });
  assert.equal(result.state, "cached");
  assert.equal(result.items.length, 1);
  assert.ok(result.checkedAt);
});
test("research outage, bad responses, changed structure and oversized bodies fail closed", async () => {
  for (const response of [
    new Response("", { status: 403 }),
    Response.json({ private: true }),
    new Response("<h1>Login</h1>", {
      headers: { "content-type": "text/html" },
    }),
    new Response("x".repeat(2_000_001), {
      headers: { "content-type": "text/html" },
    }),
  ]) {
    globalThis.fetch = async () => response;
    const result = await getResearchPage();
    assert.equal(result.state, "unavailable");
    assert.deepEqual(result.items, []);
    assert.equal(result.checkedAt, null);
  }
  globalThis.fetch = async () => {
    throw new Error("timeout");
  };
  assert.equal((await getResearchPage()).state, "unavailable");
});
test("disabled research and WordPress use only local editorial news", async (t) => {
  const wp = process.env.WORDPRESS_NEWS_ENABLED;
  process.env.WORDPRESS_NEWS_ENABLED = "false";
  t.after(() => {
    if (wp === undefined) delete process.env.WORDPRESS_NEWS_ENABLED;
    else process.env.WORDPRESS_NEWS_ENABLED = wp;
  });
  process.env.RESEARCH_ENABLED = "false";
  globalThis.fetch = async () => {
    throw new Error("Must not fetch");
  };
  assert.equal((await getResearchPage()).state, "unavailable");
  const news = await getResearchNews();
  assert.equal(news.state, "live");
  assert.ok(
    news.items.every((item) => item.categories.some((c) => c.id === 7)),
  );
});
