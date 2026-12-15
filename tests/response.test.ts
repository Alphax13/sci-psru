import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readLimitedText,
  readLimitedJson,
  isJsonResponse,
} from "../src/lib/integrations/response";

test("bounded reader decodes Thai split across stream byte boundaries and accepts exact size", async () => {
  const bytes = new TextEncoder().encode("ชื่อข่าวจริง");
  const response = new Response(
    new ReadableStream({
      start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    }),
  );
  assert.equal(await readLimitedText(response, bytes.length), "ชื่อข่าวจริง");
  assert.equal(response.body?.locked, false);
});

test("bounded reader cancels oversized headers and decompressed/chunked bodies, without trusting a small header", async () => {
  for (const header of [undefined, "1", "10000"]) {
    let cancelled = false;
    const response = new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(9));
        },
        cancel() {
          cancelled = true;
        },
      }),
      { headers: header ? { "content-length": header } : {} },
    );
    await assert.rejects(readLimitedText(response, 8), /size limit/);
    assert.equal(cancelled, true);
    assert.equal(response.body?.locked, false);
  }
});

test("bounded reader rejects missing body, invalid UTF8, JSON and read/abort errors", async () => {
  await assert.rejects(readLimitedText(new Response(null), 10), /Missing/);
  await assert.rejects(readLimitedText(new Response(Uint8Array.of(0xff)), 10));
  await assert.rejects(
    readLimitedJson(
      new Response("bad", { headers: { "content-type": "application/json" } }),
      10,
    ),
  );
  const response = new Response(
    new ReadableStream({
      start(controller) {
        controller.error(new DOMException("Aborted", "AbortError"));
      },
    }),
  );
  await assert.rejects(readLimitedText(response, 10), { name: "AbortError" });
  assert.equal(response.body?.locked, false);
  await assert.rejects(readLimitedText(new Response("x"), 0), RangeError);
});

test("JSON reader checks exact MIME type before parsing and preserves unknown payload boundary", async () => {
  assert.equal(
    isJsonResponse(
      new Response("{}", {
        headers: { "content-type": "Application/JSON; charset=utf-8" },
      }),
    ),
    true,
  );
  for (const type of [
    "text/html",
    "application/json-pretend",
    "text/application/json",
  ]) {
    await assert.rejects(
      readLimitedJson(
        new Response("{}", { headers: { "content-type": type } }),
        100,
      ),
      /content type/,
    );
  }
  assert.deepEqual(await readLimitedJson(Response.json({ data: [] }), 100), {
    data: [],
  });
});
