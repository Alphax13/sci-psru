import { T } from "@/components/language";
import { Suspense } from "react";
import { staticExport } from "@/config/build";
import { StaticCatalog } from "@/features/programs/static-catalog";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicationConfig } from "@/config/publication";
import { ChevronRight } from "lucide-react";
import { getPrograms } from "@/lib/integrations/programs";
import { parseProgramQuery, filterPrograms } from "@/features/programs/query";
import {
  CatalogControls,
  CatalogResults,
  CatalogSource,
  ProgramUnavailable,
} from "@/features/programs/catalog";
type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const query = parseProgramQuery(staticExport ? {} : await searchParams);
  const approved = getPublicationConfig().indexable;
  return {
    title: "หลักสูตรและการศึกษา",
    description:
      "สำรวจรายชื่อและข้อมูลหลักสูตรจากแหล่งทางการของคณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม พร้อมเอกสารและสถานะข้อมูลที่ตรวจสอบได้",
    robots: {
      index: approved && !query.q && query.level === "all",
      follow: approved,
    },
    ...(approved ? { alternates: { canonical: "/programs" } } : {}),
  };
}
export default async function ProgramsPage({ searchParams }: Props) {
  const query = parseProgramQuery(staticExport ? {} : await searchParams);
  const result = await getPrograms();
  return (
    <main className="container programs-page" id="main" tabIndex={-1}>
      <nav className="program-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">
          <T text="หลักสูตร" />
        </span>
      </nav>
      <header className="catalog-heading">
        <div className="section-label">FIND YOUR PATH</div>
        <h1>
          <T text="ค้นพบเส้นทางที่เป็นคุณ" />
        </h1>
        <p>
          <T text="สำรวจข้อมูลหลักสูตรจากแหล่งทางการของคณะ" />
        </p>
      </header>
      {result.state === "unavailable" ? (
        <ProgramUnavailable />
      ) : staticExport ? (
        <Suspense
          fallback={
            <p role="status">
              <T text="กำลังโหลดตัวกรองหลักสูตร…" />
            </p>
          }
        >
          <StaticCatalog programs={result.items} />
        </Suspense>
      ) : (
        <>
          <CatalogControls query={query} programs={result.items} />
          <CatalogResults
            programs={filterPrograms(result.items, query)}
            query={query}
          />
        </>
      )}
      <CatalogSource result={result} />
    </main>
  );
}
