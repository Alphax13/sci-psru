"use client";
import { T } from "@/components/language";
import { Suspense } from "react";
import { FacultyDocuments } from "@/features/faculty/documents";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { aboutNavigation } from "@/config/site";
import { useSite } from "@php/lib/api";
import { parseCommittees } from "@/features/faculty/committees";
import { CommitteeDirectory } from "@/components/faculty/committee-directory";
import "@/app/(faculty)/faculty.css";

export default function Faculty({ slug }: { slug: string[] }) {
  const result = useSite().pages;
  const page = result.pages.find((page) => page.path === `/${slug.join("/")}`);
  if (!page) notFound();
  const committees =
    page.path === "/about/board" ? parseCommittees(page.html) : null;
  const isAbout =
    page.path.startsWith("/about/") || page.path === "/public-information";
  const checked = result.checkedAt
    ? new Intl.DateTimeFormat("th-TH", {
        dateStyle: "long",
        timeZone: "Asia/Bangkok",
      }).format(new Date(result.checkedAt))
    : null;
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
            {aboutNavigation.map((item) => (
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
              <FacultyDocuments documents={page.documents} />
            </Suspense>
          ) : committees ? (
            <CommitteeDirectory groups={committees} />
          ) : (
            <article
              className={`faculty-prose ${page.kind === "gallery" ? "faculty-photo-grid" : ""}`}
              dangerouslySetInnerHTML={{ __html: page.html }}
            />
          )}
          <p className="faculty-source-note">
            <T text="ข้อมูลจากเว็บไซต์คณะ · นำเข้าเมื่อ" /> {checked}{" "}
            <T text="· แสดงตามข้อมูลที่เผยแพร่ ณ วันที่นำเข้า" />
          </p>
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
