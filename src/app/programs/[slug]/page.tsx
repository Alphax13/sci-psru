import { T } from "@/components/language";
export const dynamicParams = false;
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicationConfig } from "@/config/publication";
import { ChevronRight } from "lucide-react";
import { getPrograms } from "@/lib/integrations/programs";
import { ProgramDetail } from "@/features/programs/detail";
import {
  CatalogSource,
  ProgramCard,
  ProgramUnavailable,
} from "@/features/programs/catalog";
type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  const result = await getPrograms();
  return result.items.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPrograms();
  const program = result.items.find((p) => p.slug === slug);
  if (!program)
    return { title: "ข้อมูลหลักสูตร", robots: { index: false, follow: false } };
  const approved = getPublicationConfig().indexable;
  return {
    title: program.name,
    description:
      program.overview ||
      `ข้อมูล ${program.name} ปีหลักสูตร พ.ศ. ${program.year} จากฐานข้อมูลคณะ พร้อมที่มาและสถานะข้อมูล`,
    robots: { index: approved, follow: approved },
    ...(approved
      ? { alternates: { canonical: `/programs/${program.slug}` } }
      : {}),
  };
}
export default async function ProgramDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPrograms();
  if (result.state === "unavailable")
    return (
      <main id="main" className="container programs-page" tabIndex={-1}>
        <h1 className="program-unavailable-title">
          <T text="ข้อมูลหลักสูตร" />
        </h1>
        <ProgramUnavailable />
      </main>
    );
  const program = result.items.find((p) => p.slug === slug);
  if (!program) notFound();
  const related = result.items
    .filter((p) => p.level === program.level && p.id !== program.id)
    .slice(0, 3);
  return (
    <main className="container programs-page" id="main" tabIndex={-1}>
      <nav className="program-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <Link href="/programs">
          <T text="หลักสูตร" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">{program.name}</span>
      </nav>
      <ProgramDetail program={program} />
      {related.length > 0 && (
        <section className="program-related" aria-labelledby="related-title">
          <h2 id="related-title">
            <T text="สำรวจหลักสูตรในระดับเดียวกัน" />
          </h2>
          <div className="catalog-grid">
            {related.map((p) => (
              <ProgramCard program={p} key={p.id} />
            ))}
          </div>
        </section>
      )}
      <CatalogSource result={result} />
    </main>
  );
}
