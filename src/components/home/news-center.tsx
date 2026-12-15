"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import type { ContentResult, NewsItem } from "@/types/content";
const dateFormat = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});
export function NewsCenter({ result }: { result: ContentResult<NewsItem> }) {
  const [category, setCategory] = useState<number | null>(null);
  const categories = [
    ...new Map(
      result.items.flatMap((n) => n.categories).map((c) => [c.id, c]),
    ).values(),
  ];
  const items = result.items
    .filter(
      (n) => category === null || n.categories.some((c) => c.id === category),
    )
    .slice(0, 3);
  return (
    <>
      {categories.length > 1 && (
        <div className="filters" role="group" aria-label="กรองหมวดข่าว">
          <button
            aria-pressed={category === null}
            onClick={() => setCategory(null)}
          >
            ทั้งหมด
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite" aria-atomic="true">
        {items.length ? (
          <div className="news-grid">
            {items.map((item, i) => (
              <article
                className={`news-card ${i === 0 ? "featured" : ""}`}
                key={item.id}
              >
                <a
                  className="news-image"
                  href={item.url}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {item.image ? (
                    <Image
                      src={item.image.url}
                      alt={item.image.alt}
                      fill
                      sizes={
                        i === 0
                          ? "(max-width: 767px) 100vw, 50vw"
                          : "(max-width: 767px) 100vw, 20vw"
                      }
                      className="object-contain"
                    />
                  ) : (
                    <ImageIcon size={40} aria-hidden="true" />
                  )}
                </a>
                <div className="news-body">
                  <div className="news-meta">
                    <span>{item.categories[0]?.name || "ข่าวสาร"}</span>
                    <time dateTime={item.date}>
                      {dateFormat.format(new Date(item.date))}
                    </time>
                  </div>
                  <h3>
                    <a href={item.url}>
                      {item.title}
                      <ArrowUpRight
                        className="story-arrow"
                        size={21}
                        aria-hidden="true"
                      />
                    </a>
                  </h3>
                  {i === 0 && <p className="news-excerpt">{item.excerpt}</p>}
                  <a
                    className="read-story"
                    href={item.url}
                    aria-label={`อ่านข่าว ${item.title}`}
                  >
                    อ่านรายละเอียด
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state" role="status">
            <ImageIcon aria-hidden="true" />
            <p>
              {result.state === "unavailable"
                ? result.message
                : "ยังไม่มีข่าวในหมวดนี้"}
            </p>
            <a
              href="https://science.psru.ac.th/category/news/"
              className="text-link"
            >
              อ่านข่าวจากเว็บไซต์คณะ
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </>
  );
}
