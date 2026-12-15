import { db } from "@/lib/cms/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (
    !/^[a-f0-9]{20}\.webp$/.test(file) ||
    process.env.FACEBOOK_POSTS_ENABLED === "false" ||
    process.env.FACEBOOK_EMBED_ENABLED === "false"
  )
    return new Response(null, { status: 404 });
  const image = db()
    .prepare(
      `SELECT i.image FROM facebook_images i JOIN content c ON c.section='facebook' AND c.code=i.code
 WHERE i.code=? AND NOT coalesce(json_extract(c.payload,'$.hidden'),0) AND NOT coalesce(json_extract(c.payload,'$.inactive'),0)`,
    )
    .get(file.slice(0, 20))?.image;
  if (!(image instanceof Uint8Array))
    return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" },
  });
}
