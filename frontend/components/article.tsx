"use client";
import { useSearchParams } from "next/navigation";
import { useApi } from "@php/lib/api";
import { useLanguage } from "@/components/language";
import "./rich.css";
import Link from "next/link";
import Image from "next/image";
import type { NewsItem } from "@/types/content";
import { createElement, type ReactNode } from "react";

type Block =
  string | { tag: string; url?: string; alt?: string; children?: Block[] };
const tags = new Set(
  "p strong b em i ul ol li h2 h3 h4 blockquote figure figcaption table tbody tr td th div".split(
    " ",
  ),
);

function renderBlocks(blocks: Block[]): ReactNode {
  return blocks.map((block, key) => {
    if (typeof block === "string") return block;
    const { tag, url, alt, children } = block;
    if (tag === "br") return <br key={key} />;
    if (
      tag === "img" &&
      url?.startsWith("https://science.psru.ac.th/wp-content/uploads/")
    )
      return (
        <Image
          key={key}
          unoptimized
          src={url}
          alt={alt || ""}
          width={1200}
          height={700}
        />
      );
    const body = renderBlocks(children || []);
    if (tag === "a" && url && /^(https:\/\/|\/news\/detail\/\?id=)/.test(url))
      return (
        <a
          key={key}
          className="text-link underline"
          href={url}
          target={url.startsWith("/") ? undefined : "_blank"}
          rel="noopener noreferrer"
        >
          {body}
        </a>
      );
    return tags.has(tag) ? createElement(tag, { key }, body) : null;
  });
}
export default function Article() {
  const id = useSearchParams().get("id") || "0";
  const { data, error, loading, status } = useApi<
    (NewsItem & { body?: string; content?: Block[] }) | null
  >("/news/" + encodeURIComponent(id), null);
  const language = useLanguage();
  const versions = data?.versions;
  const active = versions?.[language]
    ? language
    : Object.keys(versions || {})[0];
  const version = versions?.[active];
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
          <h1 lang={active} className="my-5 text-3xl font-bold leading-snug">
            {version?.title || data.title}
          </h1>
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
          {version?.html ? (
            <div
              className="rich-body"
              lang={active}
              style={{ whiteSpace: "normal" }}
              dangerouslySetInnerHTML={{ __html: version.html }}
            />
          ) : data.content ? (
            <div
              style={{ whiteSpace: "normal" }}
              className="overflow-x-auto [&_p]:mb-5 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ms-6 [&_h2]:font-bold [&_h3]:font-bold"
            >
              {renderBlocks(data.content)}
            </div>
          ) : (
            <div className="whitespace-pre-wrap text-lg leading-loose">
              {data.body}
            </div>
          )}
        </article>
      )}
    </main>
  );
}
