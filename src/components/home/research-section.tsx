import { ArrowUpRight, FlaskConical } from "lucide-react";
import { TextLink } from "@/components/ui/links";
import Link from "next/link";
import type { ContentResult, NewsItem } from "@/types/content";
export function ResearchSection({
  result,
}: {
  result: ContentResult<NewsItem>;
}) {
  return (
    <section id="research" className="research-section section">
      <div className="container research-grid">
        <div>
          <h2>
            วิจัยและนวัตกรรม
            <br />
            <span>องค์ความรู้เพื่อสังคม</span>
          </h2>
          <p>
            ติดตามข่าววิจัยและค้นหาผลงานจากแหล่งข้อมูลของคณะ
            <br />
            เชื่อมโยงวิทยาศาสตร์ เทคโนโลยี และสังคม
          </p>
          <Link href="/research" className="button">
            สืบค้นผลงานวิจัย
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="research-stories">
          <FlaskConical
            className="research-symbol"
            size={38}
            strokeWidth={1.4}
            aria-hidden="true"
          />
          <h3>ข่าววิจัยจากคณะ</h3>
          {result.items.length ? (
            result.items.map((n) => (
              <a className="research-story" key={n.id} href={n.url}>
                {n.title}
                <ArrowUpRight size={21} aria-hidden="true" />
              </a>
            ))
          ) : (
            <p className="research-empty">
              {result.state === "unavailable"
                ? "ขณะนี้ไม่สามารถโหลดข่าววิจัยได้"
                : "ยังไม่มีข่าววิจัยเผยแพร่ในขณะนี้"}{" "}
              ติดตามข้อมูลได้ที่เว็บไซต์คณะ
            </p>
          )}
          <TextLink href="/news?category=7">ดูข่าววิจัยทั้งหมด</TextLink>
        </div>
      </div>
    </section>
  );
}
