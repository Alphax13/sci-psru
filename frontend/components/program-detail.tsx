"use client";
import { T } from "@/components/language";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useSite } from "@php/lib/api";
import type { ContentResult, ProgramDetails } from "@/types/content";
import { ProgramDetail } from "@/features/programs/detail";
import {
  CatalogSource,
  ProgramCard,
  ProgramUnavailable,
} from "@/features/programs/catalog";
export default function Detail({ slug }: { slug: string }) {
  const state = useSite();
  const result = state.programs as ContentResult<ProgramDetails>;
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
  if (!program && state.loadingNews)
    return (
      <main id="main" role="status">
        กำลังโหลดหลักสูตร…
      </main>
    );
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
