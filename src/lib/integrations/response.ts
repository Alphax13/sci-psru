import "server-only";

export function isJsonResponse(response: Response): boolean {
  return (
    response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ===
    "application/json"
  );
}

// Limits bytes actually delivered, including decompressed/chunked bodies.
export async function readLimitedText(
  response: Response,
  maxBytes: number,
): Promise<string> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1)
    throw new RangeError("Invalid response limit");
  if (Number(response.headers.get("content-length")) > maxBytes) {
    await response.body?.cancel();
    throw new Error("Response exceeds size limit");
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Missing response body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  const chunks: string[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) throw new Error("Response exceeds size limit");
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return chunks.join("");
  } catch (error) {
    try {
      await reader.cancel();
    } catch {
      /* Preserve the original read/abort error. */
    }
    throw error;
  } finally {
    reader.releaseLock();
  }
}

export async function readLimitedJson(
  response: Response,
  maxBytes: number,
): Promise<unknown> {
  if (!isJsonResponse(response))
    throw new Error("Unexpected response content type");
  return JSON.parse(await readLimitedText(response, maxBytes));
}

export function positiveInteger(
  value: string | undefined,
  fallback: number,
  max: number,
) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
}
