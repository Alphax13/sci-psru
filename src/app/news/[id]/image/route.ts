import { db } from "@/lib/cms/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const image = /^[1-9]\d{0,12}$/.test(id)
    ? db()
        .prepare("SELECT image FROM articles WHERE id=? AND state='published'")
        .get(id)?.image
    : null;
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
