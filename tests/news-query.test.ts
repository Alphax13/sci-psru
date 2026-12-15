import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseNewsQuery,
  newsHref,
  paginationWindow,
} from "../src/features/news/query";
test("news query bounds page/category and normalizes Unicode search without losing Thai", () => {
  assert.deepEqual(
    parseNewsQuery({
      q: "  วิทยาศาสตร์\n  & เทคโนโลยี  ",
      page: "2",
      category: "9",
    }),
    { page: 2, category: 9, q: "วิทยาศาสตร์ & เทคโนโลยี" },
  );
  for (const page of [
    "-1",
    "0",
    "10001",
    "2.1",
    "2x",
    "Infinity",
    "https://evil.example",
  ])
    assert.equal(parseNewsQuery({ page }).page, 1);
  assert.equal(parseNewsQuery({ category: "1000001" }).category, null);
  assert.equal(parseNewsQuery({ q: "x".repeat(150) }).q.length, 120);
  assert.equal(parseNewsQuery({ q: ["first", "second"] }).q, "first");
});
test("pagination URLs preserve search and category, reset page, encode special characters", () => {
  const query = { page: 4, category: 8, q: "ข่าว & วิจัย #1" };
  const url = new URL(newsHref(query, { page: 2 }), "https://local.example");
  assert.equal(url.pathname, "/news");
  assert.equal(url.searchParams.get("q"), query.q);
  assert.equal(url.searchParams.get("category"), "8");
  assert.equal(url.searchParams.get("page"), "2");
  assert.equal(url.hash, "");
  const reset = newsHref(query, { page: 1, category: null, q: "" });
  assert.equal(reset, "/news");
});
test("page window remains bounded at beginning, middle, end and empty results", () => {
  assert.deepEqual(paginationWindow(1, 12), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginationWindow(7, 12), [5, 6, 7, 8, 9]);
  assert.deepEqual(paginationWindow(12, 12), [8, 9, 10, 11, 12]);
  assert.deepEqual(paginationWindow(1, 1), [1]);
  assert.deepEqual(paginationWindow(1, 0), []);
});
