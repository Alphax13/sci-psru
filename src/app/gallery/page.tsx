import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFacultyPages } from "@/lib/integrations/faculty-pages";
import { getPublicationConfig } from "@/config/publication";
import "../(faculty)/faculty.css";
export const metadata: Metadata = {
  title: "ภาพกิจกรรม",
  description: "ภาพกิจกรรมของคณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม",
  ...(getPublicationConfig().indexable
    ? { alternates: { canonical: "/gallery" } }
    : {}),
};
export default function GalleryPage() {
  const result = getFacultyPages();
  const items = result.pages.filter((page) => page.kind === "gallery");
  return (
    <main id="main" tabIndex={-1} className="faculty-page">
      <div className="faculty-intro">
        <div className="container">
          <nav className="faculty-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
            <Link href="/">หน้าแรก</Link>
            <span aria-current="page">ภาพกิจกรรม</span>
          </nav>
          <h1>ภาพกิจกรรม</h1>
          <p>เรื่องราวและบรรยากาศของชาวคณะวิทยาศาสตร์และเทคโนโลยี</p>
        </div>
      </div>
      <div className="container faculty-gallery-index">
        <div className="faculty-gallery-grid">
          {items.map((item) => (
            <article key={item.id}>
              <div
                className="faculty-gallery-cover"
                dangerouslySetInnerHTML={{
                  __html: item.html.match(/<img\b[^>]*>/)?.[0] || "",
                }}
              />
              {item.date && (
                <time dateTime={item.date}>
                  {new Intl.DateTimeFormat("th-TH", {
                    dateStyle: "long",
                    timeZone: "Asia/Bangkok",
                  }).format(new Date(item.date))}
                </time>
              )}
              <h2>
                <Link href={item.path}>{item.title}</Link>
              </h2>
              <Link className="text-link" href={item.path}>
                ดูภาพกิจกรรม
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
        {!items.length && (
          <p className="empty-state" role="status">
            ขณะนี้ไม่สามารถแสดงภาพกิจกรรมได้
          </p>
        )}
        <div className="faculty-gallery-more">
          <h2>ความภูมิใจของชาว SCI</h2>
          <p>ชมสไลด์ภาพจากอัลบั้ม Facebook ของคณะบนหน้าแรก</p>
          <Link className="button" href="/#album">
            ชมสไลด์ภาพ
          </Link>
        </div>
      </div>
    </main>
  );
}
