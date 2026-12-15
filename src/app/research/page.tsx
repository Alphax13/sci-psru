import { T } from "@/components/language";
import { staticExport } from "@/config/build";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicationConfig } from "@/config/publication";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { parseResearchQuery } from "@/features/research/query";
import { getResearchPage, getResearchNews } from "@/lib/integrations/research";
import {
  ResearchSearch,
  ResearchResults,
  ResearchResources,
  ResearchNews,
} from "@/features/research/explorer";
import { researchPortal } from "@/config/site";
type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const query = parseResearchQuery(staticExport ? {} : await searchParams);
  const approved = getPublicationConfig().indexable;
  return {
    title: "วิจัยและนวัตกรรม",
    description:
      "สืบค้นข้อมูลผลงานการเผยแพร่จากพอร์ทัลสาธารณะของคณะวิทยาศาสตร์และเทคโนโลยี พร้อมตัวกรองปี ฐานข้อมูล และลิงก์รายละเอียดต้นทาง",
    robots: {
      index:
        approved && !query.q && !query.year && !query.index && query.page === 1,
      follow: approved,
    },
    ...(approved ? { alternates: { canonical: "/research" } } : {}),
  };
}
export default async function ResearchPage({ searchParams }: Props) {
  const query = parseResearchQuery(staticExport ? {} : await searchParams);
  const [result, news] = await Promise.all([
    getResearchPage(query),
    getResearchNews(),
  ]);
  return (
    <main id="main" className="container research-page" tabIndex={-1}>
      <nav className="research-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">
          <T text="วิจัยและนวัตกรรม" />
        </span>
      </nav>
      <header className="research-page-heading">
        <div>
          <div className="section-label">RESEARCH & INNOVATION</div>
          <h1>
            <T text="วิจัยและนวัตกรรม" />
          </h1>
          <p>
            <T text="สืบค้นผลงานจากพอร์ทัลสาธารณะของคณะ" />
          </p>
        </div>
        <a
          className="button button-secondary"
          href={`${researchPortal}/research`}
        >
          <T text="เปิดพอร์ทัลต้นทาง" />
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </header>
      <ResearchSearch
        key={JSON.stringify(query)}
        action={staticExport ? `${researchPortal}/research` : undefined}
        query={query}
        result={result}
      />
      {staticExport && (
        <p className="research-query-note">
          <T text="ผลงานด้านล่างเป็นสำเนา ณ เวลาสร้างเว็บไซต์ การค้นหาและข้อมูลล่าสุดเปิดที่พอร์ทัลคณะ" />
        </p>
      )}
      <ResearchResults
        query={query}
        result={
          staticExport
            ? { ...result, pages: [], message: "สำเนาผลงาน ณ เวลาสร้างเว็บไซต์" }
            : result
        }
      />
      <ResearchResources />
      <ResearchNews result={news} />
    </main>
  );
}
