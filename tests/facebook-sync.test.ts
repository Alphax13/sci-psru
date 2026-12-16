import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { db, mapping, records } from "../src/lib/cms/db";
import { facebookPageUrl } from "../src/config/site";
import { getFacebookPosts } from "../src/lib/integrations/facebook";
import {
  facebookStatus,
  syncFacebook,
} from "../src/lib/integrations/facebook-sync";

test("Facebook sync safely replaces the public snapshot and preserves it on failure", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "facebook-sync-"));
  const env = { ...process.env };
  const fetcher = globalThis.fetch;
  process.env.CMS_DATABASE = join(folder, "test.sqlite");
  process.env.FACEBOOK_POSTS_ENABLED = "true";
  process.env.FACEBOOK_EMBED_ENABLED = "true";
  process.env.FACEBOOK_AUTO_SYNC = "true";
  process.env.FACEBOOK_PAGE_ID = "123";
  process.env.FACEBOOK_PAGE_ACCESS_TOKEN = "fixture-token-not-a-credential";
  const sql = db();
  t.after(() => {
    globalThis.fetch = fetcher;
    for (const key of Object.keys(process.env))
      if (!(key in env)) delete process.env[key];
    Object.assign(process.env, env);
    sql.close();
    rmSync(folder, { recursive: true, force: true });
  });
  const image = await sharp({
    create: { width: 12, height: 8, channels: 3, background: "#2563eb" },
  })
    .png()
    .toBuffer();
  const post = {
    id: "123_456",
    message: "Fixture public post",
    created_time: "2026-12-15T01:00:00+0000",
    permalink_url: "https://www.facebook.com/123/posts/456",
    full_picture: "https://test.fbcdn.net/image.png",
    is_published: true,
    is_hidden: false,
    privacy: { value: "EVERYONE" },
  };
  const id = createHash("sha256").update(post.id).digest("hex").slice(0, 20);
  let data: unknown[] = [post];
  let mode: "ok" | "denied" | "outage" | "wrong-page" = "ok";
  let requests = 0;
  globalThis.fetch = async (input, options) => {
    requests++;
    const url = new URL(String(input));
    assert.equal(options?.redirect, "error");
    assert.equal(options?.cache, "no-store");
    assert.ok(options?.signal);
    if (url.hostname === "test.fbcdn.net") {
      assert.equal(options?.headers, undefined);
      return new Response(image, { headers: { "content-type": "image/png" } });
    }
    assert.equal(url.origin, "https://graph.facebook.com");
    assert.equal(url.searchParams.has("access_token"), false);
    assert.equal(
      new Headers(options?.headers).get("authorization"),
      "Bearer fixture-token-not-a-credential",
    );
    if (mode === "denied") return new Response(null, { status: 403 });
    if (mode === "outage") throw Error("fixture outage");
    if (url.pathname.endsWith("/me"))
      return Response.json({
        id: mode === "wrong-page" ? "999" : "123",
        username: new URL(facebookPageUrl).pathname.split("/")[1],
      });
    assert.ok(url.pathname.endsWith("/123/published_posts"));
    return Response.json({ data });
  };

  await t.test(
    "missing credentials never fetch or mutate the snapshot",
    async () => {
      delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
      const before = records("facebook");
      assert.equal(await syncFacebook(true), "disabled");
      assert.equal(requests, 0);
      assert.deepEqual(records("facebook"), before);
      process.env.FACEBOOK_PAGE_ACCESS_TOKEN = "fixture-token-not-a-credential";
    },
  );

  await t.test(
    "only public published posts are stored with local images",
    async () => {
      data = [
        post,
        { ...post, id: "123_457", is_hidden: true },
        { ...post, id: "123_458", is_published: false },
        { ...post, id: "123_459", privacy: { value: "SELF" } },
      ];
      assert.equal(await syncFacebook(true), "success");
      const publicPosts = getFacebookPosts();
      assert.equal(publicPosts.items.length, 1);
      assert.equal(publicPosts.items[0].id, id);
      assert.equal(
        publicPosts.items[0].image?.url,
        `/facebook/image/${id}.webp`,
      );
      assert.ok(
        sql.prepare("SELECT 1 FROM facebook_images WHERE code=?").get(id),
      );
      assert.equal(mapping("meta").facebook.method, "graph-api");
      assert.equal(facebookStatus().count, 1);
      const before = requests;
      assert.equal(await syncFacebook(), "busy");
      assert.equal(requests, before);
    },
  );

  await t.test(
    "access errors, outages and malformed records retain verified content",
    async () => {
      const before = records("facebook");
      for (const failure of ["denied", "outage", "wrong-page"] as const) {
        mode = failure;
        assert.equal(
          await syncFacebook(true),
          failure === "outage" ? "error" : "access",
        );
        assert.deepEqual(records("facebook"), before);
      }
      mode = "ok";
      for (const invalid of [
        [post, post],
        [{ ...post, id: "999_456" }],
        [{ ...post, permalink_url: "https://evil.example/post" }],
      ]) {
        data = invalid;
        assert.equal(await syncFacebook(true), "error");
        assert.deepEqual(records("facebook"), before);
      }
    },
  );

  await t.test(
    "editor titles and visibility choices survive a later sync",
    async () => {
      const old = records("facebook").find((r) => r.code === id)!;
      sql
        .prepare(
          "UPDATE content SET payload=? WHERE section='facebook' AND code=?",
        )
        .run(
          JSON.stringify({
            ...old.data,
            title: "Edited fixture title",
            customTitle: true,
            hidden: true,
          }),
          id,
        );
      data = [post];
      assert.equal(await syncFacebook(true), "success");
      assert.equal(mapping("facebook")[id].title, "Edited fixture title");
      assert.equal(mapping("facebook")[id].hidden, true);
      assert.equal(getFacebookPosts().items.length, 0);
    },
  );

  await t.test(
    "successful empty responses withdraw old posts and stored images",
    async () => {
      for (const response of [[], [{ ...post, is_hidden: true }]]) {
        data = [post];
        assert.equal(await syncFacebook(true), "success");
        assert.ok(
          sql.prepare("SELECT 1 FROM facebook_images WHERE code=?").get(id),
        );
        data = response;
        assert.equal(await syncFacebook(true), "empty");
        assert.equal(facebookStatus().result, "empty");
        assert.equal(facebookStatus().count, 0);
        assert.equal(getFacebookPosts().items.length, 0);
        assert.equal(mapping("facebook")[id].inactive, true);
        assert.equal(mapping("facebook")[id].image, null);
        assert.equal(
          sql.prepare("SELECT 1 FROM facebook_images WHERE code=?").get(id),
          undefined,
        );
      }
    },
  );
});
