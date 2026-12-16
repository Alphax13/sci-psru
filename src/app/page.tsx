import { T } from "@/components/language";
import { Suspense } from "react";
import { Hero } from "@/components/home/hero";
import { NewsCenter } from "@/components/home/news-center";
import { ProgramExplorer } from "@/components/home/program-explorer";
import { ResearchSection } from "@/components/home/research-section";
import { SmartSection } from "@/components/home/smart-section";
import { FacebookSection } from "@/components/home/facebook-section";
import { StudentAdmission } from "@/components/home/student-admission";
import { FacultyVideo } from "@/components/home/faculty-video";
import "./home-categories.css";
import { AlbumSection } from "@/components/home/album-section";
import { TextLink } from "@/components/ui/links";
import { publicNews } from "@/lib/integrations/public-news";
import { getPrograms } from "@/lib/integrations/programs";
import { getResearchNews } from "@/lib/integrations/research";
import { getSmartServices } from "@/lib/integrations/smart";
export const dynamic="force-dynamic";
function ContentLoading({ name }: { name: string }) {
  return (
    <div className="loading-state" role="status">
      <T text="กำลังโหลด" />
      <T text={name} />
      <T text="จากเว็บไซต์คณะ…" />
      <div className="skeleton" />
    </div>
  );
}
async function News() {
  const { news } = await publicNews({category:null,page:1,q:""},24);
  return <NewsCenter result={news} />;
}
async function Programs() {
  return <ProgramExplorer result={await getPrograms()} />;
}
async function Research() {
  return <ResearchSection result={await getResearchNews()} />;
}
async function Smart() {
  return <SmartSection result={await getSmartServices()} />;
}
export default function Home() {
  return (
    <main id="main" className="home-page" tabIndex={-1}>
      <Hero />
      <section
        className="section news-section"
        id="news"
        aria-labelledby="news-title"
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="news-kicker" lang="en">SCI PSRU · NEWS &amp; EVENTS</span>
              <h2 id="news-title">
                <T text="ข่าวสารและกิจกรรม" />
              </h2>
              <p>
                <T text="ข่าวสาร กิจกรรม และประกาศจากคณะ" />
              </p>
            </div>
            <TextLink href="/news">
              <T text="ข่าวทั้งหมด" />
            </TextLink>
          </div>
          <Suspense fallback={<ContentLoading name="ข่าวสาร" />}>
            <News />
          </Suspense>
        </div>
      </section>
      <div
        className="home-category learning-category"
        data-home-category="learning"
      >
        <section
          className="section programs-section"
          id="programs"
          aria-labelledby="programs-title"
        >
          <div className="container">
            <div className="section-heading">
              <div>
                <h2 id="programs-title">
                  <T text="หลักสูตรและการสมัครเรียน" />
                </h2>
                <p>
                  <T text="สำรวจหลักสูตรวิทยาศาสตร์และเทคโนโลยีจากฐานข้อมูลคณะ" />
                </p>
              </div>
              <TextLink href="/programs">
                <T text="ดูหลักสูตรทั้งหมด" />
              </TextLink>
            </div>
            <Suspense fallback={<ContentLoading name="หลักสูตร" />}>
              <Programs />
            </Suspense>
          </div>
        </section>
        <FacultyVideo />
        <div className="container admission-category">
          <StudentAdmission />
        </div>
      </div>
      <div
        className="home-category stories-category"
        data-home-category="stories"
      >
        <FacebookSection />
        <AlbumSection />
      </div>
      <Suspense
        fallback={
          <section className="container section">
            <ContentLoading name="ข่าววิจัย" />
          </section>
        }
      >
        <Research />
      </Suspense>
      <Suspense
        fallback={
          <section className="container section">
            <ContentLoading name="บริการ" />
          </section>
        }
      >
        <Smart />
      </Suspense>
    </main>
  );
}
