import { T } from "@/components/language";
import Link from "next/link";
import {
  BookOpen,
  BriefcaseBusiness,
  FileText,
  ArrowUpRight,
  Info,
  CalendarDays,
  Clock3,
  GraduationCap,
} from "lucide-react";
import { site } from "@/config/site";
import { programLevels } from "./model";
import type { ProgramDetails } from "@/types/content";
function SourcePage({
  program,
  page,
}: {
  program: ProgramDetails;
  page: number | null;
}) {
  if (!program.document || !page) return null;
  return (
    <p className="program-evidence">
      <a href={program.document.viewerUrl}>
        <T text="สรุปจากเอกสาร PDF หน้า" /> {page} <T text="(นับจากหน้าแรก)" />
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </p>
  );
}
export function ProgramDetail({ program }: { program: ProgramDetails }) {
  const document = program.document;
  return (
    <>
      <header className="program-detail-hero">
        <span>
          <T text={programLevels[program.level]} />
        </span>
        <h1>{program.name}</h1>
        {program.englishName && <p lang="en">{program.englishName}</p>}
        <p>
          <CalendarDays size={18} aria-hidden="true" />
          <T text="ปีหลักสูตร พ.ศ." /> {program.year}
        </p>
      </header>
      <div className="program-detail-grid">
        <div className="program-detail-main">
          <section
            className="program-detail-section"
            aria-labelledby="overview-title"
          >
            <h2 id="overview-title">
              <BookOpen size={24} aria-hidden="true" />
              <T text="เกี่ยวกับหลักสูตร" />
            </h2>
            {program.overview ? (
              <>
                <p className="whitespace-pre-line">{program.overview}</p>
                <SourcePage program={program} page={program.overviewPage} />
              </>
            ) : (
              <div className="program-missing">
                <Info size={20} aria-hidden="true" />
                <p>
                  {document?.status === "review-required"
                    ? "ข้อมูลในเอกสารอ้างอิงต้องตรวจสอบเพิ่มเติม จึงยังไม่แสดงคำอธิบายหลักสูตรจากเอกสารนี้"
                    : "ยังไม่มีคำอธิบายหลักสูตรจากเอกสารที่ตรวจสอบได้ กรุณาติดต่อคณะหรือดูแหล่งข้อมูลต้นทาง"}
                </p>
              </div>
            )}
          </section>
          <section
            className="program-detail-section"
            aria-labelledby="careers-title"
          >
            <h2 id="careers-title">
              <BriefcaseBusiness size={24} aria-hidden="true" />
              <T text="แนวทางอาชีพ" />
            </h2>
            {program.careerPaths ? (
              <>
                <p className="program-section-intro">
                  <T text="ตัวอย่างแนวทางจากเอกสารหลักสูตร" />
                </p>
                <ul className="program-careers">
                  {program.careerPaths.map((career) => (
                    <li key={career}>{career}</li>
                  ))}
                </ul>
                <SourcePage program={program} page={program.careersPage} />
                <p className="program-evidence">
                  <T text="ตรวจสอบเงื่อนไขของแต่ละตำแหน่งและวิชาชีพเพิ่มเติมกับหน่วยงานที่เกี่ยวข้อง" />
                </p>
              </>
            ) : (
              <p className="program-missing">
                <T text="ยังไม่มีข้อมูลแนวทางอาชีพที่ยืนยันได้สำหรับรายการนี้" />
              </p>
            )}
          </section>
          {program.eligibility && (
            <section className="program-detail-section">
              <h2>คุณสมบัติผู้สมัคร</h2>
              <p className="whitespace-pre-line">{program.eligibility}</p>
            </section>
          )}
          {program.contact && (
            <section className="program-detail-section">
              <h2>ติดต่อหลักสูตร</h2>
              <p className="whitespace-pre-line wrap-anywhere">
                {program.contact}
              </p>
            </section>
          )}
          <section
            className="program-detail-section"
            aria-labelledby="documents-title"
          >
            <h2 id="documents-title">
              <FileText size={24} aria-hidden="true" />
              <T text="เอกสารหลักสูตร" />
            </h2>
            {document ? (
              <>
                <div className="program-document">
                  <FileText size={28} strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <h3>{document.title}</h3>
                    <p>
                      {document.status === "checked"
                        ? "ตรวจอ่านไฟล์ PDF จากลิงก์ที่คณะเผยแพร่แล้ว"
                        : "เอกสารอ้างอิงต้องตรวจสอบเพิ่มเติม"}
                    </p>
                    <a className="text-link" href={document.viewerUrl}>
                      <T text="เปิดเอกสารอ้างอิง" />
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                    {document.pdfUrl && (
                      <a
                        className="text-link program-pdf-link"
                        href={document.pdfUrl}
                      >
                        <T text="เปิดไฟล์ PDF ต้นฉบับ" />
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
                <div
                  className={`program-document-note ${document.status === "review-required" ? "review-required" : ""}`}
                  role="note"
                >
                  <Info size={20} aria-hidden="true" />
                  <p>
                    {document.note ||
                      "ใช้เอกสารตามรุ่นที่แหล่งข้อมูลเผยแพร่ และตรวจสอบฉบับที่ใช้จริงกับคณะก่อนนำไปอ้างอิง"}
                  </p>
                </div>
              </>
            ) : (
              <div className="program-missing">
                <Info size={20} aria-hidden="true" />
                <p>
                  <T text="ยังไม่มีลิงก์เอกสารหลักสูตรที่ตรวจสอบได้ในชุดข้อมูลนี้" />
                </p>
              </div>
            )}
          </section>
        </div>
        <aside className="program-facts" aria-labelledby="facts-title">
          <h2 id="facts-title">
            <T text="ข้อมูลหลักสูตร" />
          </h2>
          <dl>
            {program.degree && (
              <div>
                <dt>ชื่อปริญญา</dt>
                <dd>{program.degree}</dd>
              </div>
            )}
            {program.duration && (
              <div>
                <dt>ระยะเวลาศึกษา</dt>
                <dd>{program.duration}</dd>
              </div>
            )}
            {program.credits && (
              <div>
                <dt>หน่วยกิตรวม</dt>
                <dd>{program.credits} หน่วยกิต</dd>
              </div>
            )}
            <div>
              <dt>
                <GraduationCap size={18} aria-hidden="true" />
                <T text="ระดับการศึกษา" />
              </dt>
              <dd>
                <T text={programLevels[program.level]} />
              </dd>
            </div>
            <div>
              <dt>
                <CalendarDays size={18} aria-hidden="true" />
                <T text="ปีหลักสูตร" />
              </dt>
              <dd>
                <T text="พ.ศ." /> {program.year}
              </dd>
            </div>
            <div>
              <dt>
                <Clock3 size={18} aria-hidden="true" />
                <T text="สถานะรับสมัคร" />
              </dt>
              <dd>
                <T text="รอยืนยันจากประกาศล่าสุด" />
              </dd>
            </div>
          </dl>
          <a className="button" href={site.admissionUrl}>
            <T text="ตรวจสอบการรับสมัคร" />
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <p className="program-evidence">
            <T text="กำหนดการ คุณสมบัติ และจำนวนรับ ใช้ตามประกาศรับสมัครของมหาวิทยาลัย" />
          </p>
          <a className="text-link" href={program.url}>
            <T text="ข้อมูลหลักสูตรจากคณะ" />
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <Link className="text-link" href="/programs">
            <T text="สำรวจหลักสูตรอื่น" />
          </Link>
        </aside>
      </div>
    </>
  );
}
