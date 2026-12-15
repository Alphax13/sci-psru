import { test } from "node:test";
import assert from "node:assert/strict";
import { publicNewsEndpoint } from "../src/features/news/browser-api";

test("static news uses only the fixed public WordPress host and bounded published queries", () => {
  for (const origin of ["http://localhost:3080", "https://untrusted.example", "https://science.psru.ac.th"]) {
    const url = publicNewsEndpoint({ page: 2, category: 8, q: "ข่าว & วิทย์" }, origin);
    assert.equal(url.origin, "https://science.psru.ac.th");
    assert.equal(url.pathname, "/wp-json/wp/v2/posts");
    assert.equal(url.searchParams.get("per_page"), "9");
    assert.equal(url.searchParams.get("status"), "publish");
    assert.equal(url.searchParams.get("page"), "2");
    assert.equal(url.searchParams.get("categories"), "8");
    assert.equal(url.searchParams.get("search"), "ข่าว & วิทย์");
  }
});
