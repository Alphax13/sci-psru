"use client";
import { T, useTranslate, useLanguage } from "@/components/language";
import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, ImageIcon } from "lucide-react";
import type { ContentResult, NewsItem } from "@/types/content";
const dateFormat = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});
export function NewsCenter({ result }: { result: ContentResult<NewsItem> }) {
  const [category, setCategory] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const t = useTranslate();
  function filter(id: number | null) {
    setCategory(id);
    setPage(0);
  }
  const categories = [
    ...new Map(
      result.items.flatMap((n) => n.categories).map((c) => [c.id, c]),
    ).values(),
  ];
  const filtered = result.items.filter(
    (n) => category === null || n.categories.some((c) => c.id === category),
  );
  const pages = Math.ceil(filtered.length / 3);
  const current = page < pages ? page : 0;
  const language = useLanguage();
  const items = filtered
    .slice(current * 3, current * 3 + 3)
    .map((item) => ({ ...item, ...item.versions?.[language] }));
  return (
    <>
      {result.message && result.state !== "unavailable" && (
        <p role="status">
          {result.message}{" "}
        </p>
      )}
      <div className="news-toolbar">
        {categories.length > 1 && (
          <div className="filters" role="group" aria-label="กรองหมวดข่าว">
            <button
              aria-pressed={category === null}
              onClick={() => filter(null)}
            >
              <T text="ทั้งหมด" />
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                aria-pressed={category === c.id}
                onClick={() => filter(c.id)}
              >
                <T text={c.name} />
              </button>
            ))}
          </div>
        )}
        {pages > 1 && (
          <div className="news-switcher">
            <button
              type="button"
              aria-label={t("ข่าวชุดก่อนหน้า")}
              onClick={() => setPage((current + pages - 1) % pages)}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <span>
              {current + 1} / {pages}
            </span>
            <button
              type="button"
              aria-label={t("ข่าวชุดถัดไป")}
              onClick={() => setPage((current + 1) % pages)}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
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
                      unoptimized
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
                    <span>
                      <T text={item.categories[0]?.name || "ข่าวสาร"} />
                    </span>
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
                    <T text="อ่านรายละเอียด" />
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
              {result.state === "unavailable" ? (
                result.message
              ) : (
                <T text="ยังไม่มีข่าวในหมวดนี้" />
              )}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
