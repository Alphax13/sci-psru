"use client";
import { useSearchParams } from "next/navigation";
import { useApi } from "@php/lib/api";
import Link from "next/link";
import Image from "next/image";
import type { NewsItem } from "@/types/content";
export default function Article() {
  const id = useSearchParams().get("id") || "0";
  const { data, error, loading, status } = useApi<
    (NewsItem & { body: string }) | null
  >("/news/" + encodeURIComponent(id), null);
  return (
    <main
      id="main"
      className="container"
      style={{ maxWidth: 840, paddingBlock: 60, overflowWrap: "anywhere" }}
    >
      <Link className="text-link" href="/news">
        ← ข่าวทั้งหมด
      </Link>
      {loading ? (
        <p role="status">กำลังโหลดข่าว…</p>
      ) : error || !data ? (
        <h1>
          {error && status !== 404
            ? "ไม่สามารถโหลดข่าวได้ในขณะนี้"
            : "ไม่พบหน้าที่ต้องการ"}
        </h1>
      ) : (
        <article className="article-reading">
          <p className="mt-8 text-muted">
            {data.categories[0]?.name} ·{" "}
            {new Date(data.date).toLocaleDateString("th-TH", {
              dateStyle: "long",
              timeZone: "Asia/Bangkok",
            })}
          </p>
          <h1 className="my-5 text-3xl font-bold leading-snug">{data.title}</h1>
          {data.image && (
            <Image
              unoptimized
              width={1200}
              height={700}
              className="mb-8 h-auto w-full rounded-2xl"
              src={data.image.url}
              alt={data.image.alt}
            />
          )}
          <div className="whitespace-pre-wrap text-lg leading-loose">
            {data.body}
          </div>
        </article>
      )}
    </main>
  );
}
