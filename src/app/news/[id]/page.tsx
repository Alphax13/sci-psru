import { db } from "@/lib/cms/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { T } from "@/components/language";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
async function article({ params }: Props) {
  const { id } = await params;
  if (!/^[1-9]\d{0,12}$/.test(id)) notFound();
  const row = db()
    .prepare(
      "SELECT a.id,a.title,a.body,a.published,a.image IS NOT NULL AS photo,a.alt,a.revision,c.name FROM articles a JOIN categories c ON a.category=c.id WHERE a.id=? AND a.state='published'",
    )
    .get(id);
  if (!row) notFound();
  return row;
}
export async function generateMetadata(props: Props) {
  return { title: String((await article(props)).title) };
}
export default async function Article(props: Props) {
  const row = await article(props);
  return (
    <main
      id="main"
      className="container"
      style={{ maxWidth: 840, paddingBlock: 60, overflowWrap: "anywhere" }}
    >
      <Link className="text-link" href="/news">
        ← <T text="ข่าวทั้งหมด" />
      </Link>
      <article>
        <p className="mt-8 text-muted">
          <T text={String(row.name)} /> ·{" "}
          {new Date(String(row.published)).toLocaleDateString("th-TH", {
            dateStyle: "long",
            timeZone: "Asia/Bangkok",
          })}
        </p>
        <h1 className="my-5 text-3xl font-bold leading-snug">
          {String(row.title)}
        </h1>
        {row.photo === 1 && (
          <Image
            unoptimized
            width={1200}
            height={700}
            className="mb-8 h-auto w-full rounded-2xl"
            src={"/news/" + row.id + "/image?v=" + row.revision}
            alt={String(row.alt)}
          />
        )}
        <div className="whitespace-pre-wrap text-lg leading-loose">
          {String(row.body)}
        </div>
      </article>
    </main>
  );
}
