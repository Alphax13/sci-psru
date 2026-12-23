"use client";
import { T } from "@/components/language";
import { Suspense } from "react";
import { FacultyDocuments } from "@/features/faculty/documents";
import Link from "next/link";

import { ChevronRight } from "lucide-react";
import { aboutNavigation } from "@/config/site";
import { apiBase, useSite } from "@php/lib/api";
import { parseCommittees } from "@/features/faculty/committees";
import { CommitteeDirectory } from "@/components/faculty/committee-directory";
import "@/app/(faculty)/faculty.css";

export default function Faculty({ slug }: { slug: string[] }) {
  const { pages: result, downloads, loadingNews } = useSite();
  const page = result.pages.find((page) => page.path === `/${slug.join("/")}`);
  if (!page && loadingNews)
    return (
      <main id="main" role="status">
        กำลังโหลดหน้าคณะ…
      </main>
    );
  if (!page)
    return (
      <main id="main" className="container">
        <h1>ไม่พบหน้าคณะ</h1>
        <Link href="/">กลับหน้าแรก</Link>
      </main>
    );
  const committees =
    page.path === "/about/board" ? parseCommittees(page.html) : null;
  const isAbout =
    page.path.startsWith("/faculty-page/") ||
    page.path.startsWith("/about/") ||
    page.path === "/public-information";
  return (
    <main id="main" tabIndex={-1} className="faculty-page">
      <div className="faculty-intro">
        <div className="container">
          <nav className="faculty-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
            <Link href="/">
              <T text="หน้าแรก" />
            </Link>
            <ChevronRight size={15} aria-hidden="true" />
            {page.kind === "gallery" && (
              <>
                <Link href="/gallery">
                  <T text="ภาพกิจกรรม" />
                </Link>
                <ChevronRight size={15} aria-hidden="true" />
              </>
            )}
            <span aria-current="page">
              <T text={page.title} />
            </span>
          </nav>
          <h1>
            <T text={page.title} />
          </h1>
        </div>
      </div>
      <div
        className={`container faculty-layout ${isAbout ? "faculty-with-nav" : ""}`}
      >
        {isAbout && (
          <nav className="faculty-side-nav" aria-label="ข้อมูลเกี่ยวกับคณะ">
            {[
              ...aboutNavigation.filter((item) =>
                result.pages.some((p) => p.path === item.href),
              ),
              ...result.pages
                .filter((p) => p.path.startsWith("/faculty-page/"))
                .map((p) => ({ href: p.path, label: p.title })),
            ].map((item) => (
              <Link
                href={item.href}
                key={item.href}
                aria-current={item.href === page.path ? "page" : undefined}
              >
                <T text={item.label} />
              </Link>
            ))}
          </nav>
        )}
        <div className="faculty-content">
          {page.kind === "downloads" ? (
            <Suspense
              fallback={
                <p role="status">
                  <T text="กำลังโหลดเอกสาร…" />
                </p>
              }
            >
              {loadingNews ? (
                <p role="status">กำลังโหลดเอกสาร…</p>
              ) : downloads ? (
                <FacultyDocuments
                  documents={page.documents}
                  changes={downloads}
                  base={apiBase + "/downloads"}
                />
              ) : (
                <p role="alert">ไม่สามารถโหลดรายการเอกสารได้ในขณะนี้</p>
              )}
            </Suspense>
          ) : committees ? (
            <CommitteeDirectory groups={committees} />
          ) : (
            <article
              className={`faculty-prose ${page.kind === "gallery" ? "faculty-photo-grid" : ""}`}
              dangerouslySetInnerHTML={{ __html: page.html }}
            />
          )}
          {page.kind === "gallery" && (
            <Link className="text-link" href="/gallery">
              <T text="กลับไปภาพกิจกรรมทั้งหมด" />
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
