import { T } from "@/components/language";
import { Suspense } from "react";
import { FacultyDocuments } from "@/features/faculty/documents";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { aboutNavigation } from "@/config/site";
import { getFacultyPages } from "@/lib/integrations/faculty-pages";
import { getPublicationConfig } from "@/config/publication";
import { parseCommittees } from "@/features/faculty/committees";
import { CommitteeDirectory } from "@/components/faculty/committee-directory";
import "../faculty.css";

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ q?: string }>;
};
export const dynamicParams = false;
export function generateStaticParams() {
  return getFacultyPages().pages.map((page) => ({
    slug: page.path.slice(1).split("/"),
  }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getFacultyPages().pages.find(
    (page) => page.path === `/${slug.join("/")}`,
  );
  return {
    title: page?.title ?? "ไม่พบหน้า",
    ...(page && getPublicationConfig().indexable
      ? { alternates: { canonical: page.path } }
      : {}),
    description: page
      ? `${page.title} คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม`
      : undefined,
  };
}
export default async function FacultyPage({ params }: Props) {
  const { slug } = await params;
  const result = getFacultyPages();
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
