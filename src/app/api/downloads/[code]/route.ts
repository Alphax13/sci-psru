import { db } from "@/lib/cms/db";
import type { Change } from "@/features/faculty/downloads";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const row = db()
    .prepare(
      "SELECT a.payload meta,b.payload file FROM content a JOIN content b ON a.code=b.code WHERE a.section='downloads' AND b.section='download_files' AND a.code=?",
    )
    .get(code);
  if (row) {
    const meta: Change["data"] = JSON.parse(String(row.meta));
    if (meta.published)
      return new Response(Buffer.from(JSON.parse(String(row.file)), "base64"), {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="document.${meta.ext}"; filename*=UTF-8''${encodeURIComponent(meta.title)}.${meta.ext}`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
        },
      });
  }
  return new Response(null, { status: 404 });
}
