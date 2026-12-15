import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  getPublicTqfDocuments,
  getSmartServices,
  publicTqfUrl,
} from "../src/lib/integrations/smart";
import { publicTqfEmptySchema } from "../src/lib/validation/smart";

const empty = {
  data: [],
  pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 1 },
};
const originalFetch = globalThis.fetch;
const enabled = process.env.SMART_TQF_ENABLED;
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (enabled === undefined) delete process.env.SMART_TQF_ENABLED;
  else process.env.SMART_TQF_ENABLED = enabled;
});
const json = (body: unknown) =>
  new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });

test("TQF accepts only the observed empty contract, never unverified/private records", () => {
  assert.equal(publicTqfEmptySchema.safeParse(empty).success, true);
  for (const body of [
    [],
    {},
    { ...empty, secret: "private" },
    { ...empty, data: [{ id: "private", status: "draft" }] },
    { ...empty, data: [{ id: "claimed-public", status: "published" }] },
    { ...empty, pagination: { ...empty.pagination, totalItems: 1 } },
  ])
    assert.equal(publicTqfEmptySchema.safeParse(body).success, false);
});

test("TQF requests only fixed read-only public endpoint without credentials or redirects", async () => {
  process.env.SMART_TQF_ENABLED = "true";
  globalThis.fetch = async (input, init) => {
    assert.equal(
      String(input),
      "https://sciplatform.psru.ac.th/api/public/tqf/documents",
    );
    assert.equal(init?.method, "GET");
    assert.equal(init?.credentials, "omit");
    assert.equal(init?.redirect, "error");
    assert.ok(init?.signal);
    assert.deepEqual(init?.headers, { Accept: "application/json" });
    assert.ok(
      (init as RequestInit & { next: { revalidate: number } }).next.revalidate >
        0,
    );
    return json(empty);
  };
  const result = await getPublicTqfDocuments();
  assert.equal(result.state, "cached");
  assert.ok(result.checkedAt);
  assert.deepEqual(result.items, []);
  assert.equal(result.source, publicTqfUrl);
});

test("TQF failures, timeout, malformed JSON, unverified schema and oversized stream fail closed", async () => {
  process.env.SMART_TQF_ENABLED = "true";
  const responses = [
    () => Promise.reject(new DOMException("Timeout", "TimeoutError")),
    async () => new Response("denied", { status: 403 }),
    async () =>
      new Response("", { status: 302, headers: { location: "/login" } }),
    async () =>
      new Response("<form>Login</form>", {
        headers: { "content-type": "text/html" },
      }),
    async () =>
      new Response("bad json", {
        headers: { "content-type": "application/json" },
      }),
    async () =>
      json({
        ...empty,
        data: [
          {
            title: "Private Secret",
            status: "draft",
            url: "javascript:alert(1)",
          },
        ],
      }),
    async () =>
      new Response(" ".repeat(256001), {
        headers: { "content-type": "application/json" },
      }),
    async () =>
      new Response("{}", {
        headers: {
          "content-type": "application/json",
          "content-length": "256001",
        },
      }),
  ];
  for (const response of responses) {
    globalThis.fetch = response;
    const result = await getPublicTqfDocuments();
    assert.equal(result.state, "unavailable");
    assert.equal(result.checkedAt, null);
    assert.deepEqual(result.items, []);
    assert.equal(JSON.stringify(result).includes("Private Secret"), false);
  }
});

test("disabled TQF performs no fetch and preserves independent five-service directory", async () => {
  process.env.SMART_TQF_ENABLED = "false";
  globalThis.fetch = async () => {
    throw new Error("Must not fetch");
  };
  assert.equal((await getPublicTqfDocuments()).state, "unavailable");
  const directory = await getSmartServices();
  assert.equal(directory.items.length, 5);
  assert.ok(
    directory.items.every(
      (s) =>
        s.access === "portal" && s.url === "https://sciplatform.psru.ac.th/",
    ),
  );
  assert.equal(
    directory.items.some((s) => /clean|ความสะอาด/i.test(s.id + s.name)),
    false,
  );
});
