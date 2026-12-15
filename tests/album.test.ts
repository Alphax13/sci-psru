import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { getFacebookAlbum } from "../src/lib/integrations/facebook-album";

test("album contains only verified photos from the requested album with local full-size assets", () => {
  const result = getFacebookAlbum();
  assert.equal(result.state, "cached");
  assert.equal(result.items.length, 8);
  assert.ok(result.checkedAt);
  for (const photo of result.items) {
    const source = new URL(photo.source);
    assert.equal(source.searchParams.get("set"), "a.1362321582594163");
    assert.equal(source.searchParams.get("fbid"), photo.id);
    assert.ok(existsSync(`public${photo.url}`));
    assert.ok(photo.width >= 720 && photo.height >= 720);
  }
});

test("disabled album does not replace real photos with samples", () => {
  const original = process.env.FACEBOOK_ALBUM_ENABLED;
  try {
    process.env.FACEBOOK_ALBUM_ENABLED = "false";
    assert.equal(getFacebookAlbum().state, "unavailable");
    assert.deepEqual(getFacebookAlbum().items, []);
  } finally {
    if (original === undefined) delete process.env.FACEBOOK_ALBUM_ENABLED;
    else process.env.FACEBOOK_ALBUM_ENABLED = original;
  }
});
