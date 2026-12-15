import { db } from "@/lib/cms/db";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ code: string; version: string }> },
) {
  const { code, version } = await params;
  if (
    !/^(executive|chairs|academic|support)-\d+$/.test(code) ||
    !/^\d+$/.test(version)
  )
    return new Response(null, { status: 404 });
  const image = db()
    .prepare("SELECT image FROM portraits WHERE code=? AND version=?")
    .get(code, version)?.image;
  if (!(image instanceof Uint8Array))
    return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
