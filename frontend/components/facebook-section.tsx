"use client";
import { T } from "@/components/language";
import Image from "next/image";
import { ArrowRight, CalendarDays, ImageIcon, Tag } from "lucide-react";
import { facebookPageUrl } from "@/config/site";
import { TextLink } from "@/components/ui/links";
import { useEffect, useState } from "react";
import { apiBase, type SiteData } from "@php/lib/api";
import "@/app/facebook-cards.css";

export function FacebookSection() {
  const [result, setResult] = useState<(SiteData["facebook"] & {
    automatic: boolean; failed: boolean;
  }) | null>(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let busy = false;
    async function refresh() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const response = await fetch(apiBase + "/facebook", {
          cache: "no-store", headers: { Accept: "application/json" },
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30000)]),
        });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!Array.isArray(data?.items)) throw Error();
        setResult(data);
        setOffline(false);
      } catch {
        if (!controller.signal.aborted) setOffline(true);
      } finally {
        busy = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const dateFormat = new Intl.DateTimeFormat("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  });
  return (
    <section
      className="section facebook-section"
      id="facebook"
      aria-labelledby="facebook-title"
    >
      <div className="container">
        <div className="section-heading facebook-heading">
          <div>
            <h2 id="facebook-title">
              <T text="เรื่องราวจาก Facebook" />
            </h2>
            <p>
              {offline || result?.failed ? "อัปเดตจาก Facebook ไม่สำเร็จ" :
                !result ? "กำลังโหลดโพสต์…" : "ข่าวสารและกิจกรรมจากเพจคณะ"}
            </p>
          </div>
          <TextLink href={facebookPageUrl}>
            <T text="ดูเพิ่มเติมบน Facebook" />
          </TextLink>
        </div>
        {!result ? null : result.items.length ? (
          <div className="facebook-cards-grid">
            {result.items.map((post) => (
              <article
                className="facebook-post-card"
                key={post.id}
                data-facebook-post={post.id}
              >
                <div className="facebook-post-media">
                  {post.image ? (
                    <Image
                      src={post.image.url}
                      unoptimized={post.image.url.startsWith(
                        "/facebook/image/",
                      )}
                      alt={post.image.alt}
                      fill
                      sizes="(max-width: 599px) 90vw, (max-width: 1023px) 45vw, (max-width: 1179px) 30vw, 300px"
                    />
                  ) : (
                    <ImageIcon size={36} aria-hidden="true" />
                  )}
                  <span className="facebook-post-tag">
                    <Tag size={12} aria-hidden="true" />
                    <T text="Facebook คณะ" />
                  </span>
                </div>
                <div className="facebook-post-body">
                  {post.publishedAt && (
                    <time dateTime={post.publishedAt}>
                      <CalendarDays size={14} aria-hidden="true" />
                      {dateFormat.format(new Date(post.publishedAt))}
                    </time>
                  )}
                  <h3>{post.title}</h3>
                  <a
                    className="facebook-post-open"
                    href={post.permalink ?? post.source}
                    aria-label={`เปิดเพจ Facebook: ${post.title}`}
                  >
                    <T text="เปิดเพจ Facebook" />
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state" role="status">
            <p>{result.message}</p>
            <TextLink href={facebookPageUrl}>
              <T text="เปิดเพจ Facebook" />
            </TextLink>
          </div>
        )}
      </div>
    </section>
  );
}
