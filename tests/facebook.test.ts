import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { getFacebookPosts } from "../src/lib/integrations/facebook";

test("Facebook cards contain verified previews and local photos, without guessed dates or permalinks", () => {
  const result = getFacebookPosts();
  assert.equal(result.state, "cached");
  assert.ok(result.items.length > 0 && result.items.length <= 10);
  assert.ok(result.checkedAt && Number.isFinite(Date.parse(result.checkedAt)));
  assert.match(result.message!, /สำเนา/);
  for (const item of result.items) {
    assert.equal(item.source, "https://www.facebook.com/science.psru.ac.th/");
    assert.equal(item.publishedAt, null);
    assert.equal(item.permalink, null);
    assert.ok(item.image && existsSync(`public${item.image.url}`));
    assert.ok(!/[<>]/.test(item.title));
  }
});

test("disabling Facebook preserves an honest empty result instead of substituting website news", () => {
  const original = process.env.FACEBOOK_POSTS_ENABLED;
  try {
    process.env.FACEBOOK_POSTS_ENABLED = "false";
    const result = getFacebookPosts();
    assert.equal(result.state, "unavailable");
    assert.deepEqual(result.items, []);
    assert.equal(result.checkedAt, null);
  } finally {
    if (original === undefined) delete process.env.FACEBOOK_POSTS_ENABLED;
    else process.env.FACEBOOK_POSTS_ENABLED = original;
  }
});
