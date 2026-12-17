import { T } from "@/components/language";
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
            <T text="วิจัยและนวัตกรรม" />
            <br />
            <span>
              <T text="องค์ความรู้เพื่อสังคม" />
            </span>
          </h2>
          <p>
            <T text="ติดตามข่าววิจัยและค้นหาผลงานจากแหล่งข้อมูลของคณะ" />
            <br />
            <T text="เชื่อมโยงวิทยาศาสตร์ เทคโนโลยี และสังคม" />
          </p>
          <Link href="/research" className="button">
            <T text="สืบค้นผลงานวิจัย" />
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
          <h3>
            <T text="ข่าววิจัยจากคณะ" />
          </h3>
          {result.items.length ? (
            result.items.slice(0, 5).map((n) => (
              <a className="research-story" key={n.id} href={n.url}>
                {n.title}
                <ArrowUpRight size={21} aria-hidden="true" />
              </a>
            ))
          ) : (
            <p className="research-empty">
              {result.state === "unavailable" ? (
                <T text="ขณะนี้ไม่สามารถโหลดข่าววิจัยได้" />
              ) : (
                <T text="ยังไม่มีข่าววิจัยเผยแพร่ในขณะนี้" />
              )}{" "}
              <T text="ติดตามข้อมูลได้ที่เว็บไซต์คณะ" />
            </p>
          )}
          <TextLink href="/news?category=7">
            <T text="ดูข่าววิจัยทั้งหมด" />
          </TextLink>
        </div>
      </div>
    </section>
  );
}
