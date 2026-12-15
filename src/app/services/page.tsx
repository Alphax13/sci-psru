import { T } from "@/components/language";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicationConfig } from "@/config/publication";
import {
  ArrowUpRight,
  ChevronRight,
  Monitor,
  FileText,
  CalendarDays,
  FlaskConical,
  ListChecks,
  CircleAlert,
} from "lucide-react";
import {
  getPublicTqfDocuments,
  getSmartServices,
} from "@/lib/integrations/smart";
import { site } from "@/config/site";
import "./services.css";

export const metadata: Metadata = {
  title: "บริการดิจิทัล — SCI SMART",
  description:
    "รวมบริการ SCI SMART และสถานะข้อมูลเอกสาร TQF สาธารณะของคณะวิทยาศาสตร์และเทคโนโลยี",
  ...(getPublicationConfig().indexable
    ? { alternates: { canonical: "/services" } }
    : {}),
};
export const revalidate = 900;
const icons = {
  asset: Monitor,
  tqf: FileText,
  room: CalendarDays,
  research: FlaskConical,
  work: ListChecks,
};

export default async function ServicesPage() {
  const [directory, documents] = await Promise.all([
    getSmartServices(),
    getPublicTqfDocuments(),
  ]);
  const available = documents.state !== "unavailable";
  return (
    <main id="main" className="container services-page" tabIndex={-1}>
      <nav className="services-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">
          <T text="บริการดิจิทัล" />
        </span>
      </nav>
      <header className="services-heading">
        <h1>
          <T text="บริการดิจิทัล" />
        </h1>
        <p>
          <T text="เชื่อมต่อการทำงานผ่าน SCI SMART" />
        </p>
      </header>
      <section className="services-portal" aria-labelledby="portal-title">
        <h2 id="portal-title">
          SCI <span>SMART</span>
        </h2>
        <p>
          <T text="เข้าสู่พอร์ทัลด้วยบัญชีและสิทธิ์ของคุณ" />
        </p>
        <a className="button" href={site.smartUrl}>
          <T text="เปิด SCI SMART" />
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </section>
      <section className="services-directory" aria-labelledby="directory-title">
        <h2 id="directory-title">
          <T text="เลือกบริการ" />
        </h2>
        <p>
          <T text="ทุกบริการเปิดผ่านพอร์ทัล SCI SMART" />
        </p>
        <ul className="service-list">
          {directory.items.map((service) => {
            const Icon = icons[service.id as keyof typeof icons] ?? Monitor;
            return (
              <li key={service.id}>
                <a className="service-row" href={service.url}>
                  <Icon size={27} strokeWidth={1.7} aria-hidden="true" />
                  <div>
                    <h3>{service.name}</h3>
                    <p>
                      <T text={service.description} />
                    </p>
                  </div>
                  <ArrowUpRight
                    className="service-arrow"
                    size={21}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      <section
        className="services-documents"
        aria-labelledby="documents-title"
        data-state={documents.state}
      >
        <h2 id="documents-title">
          <T text="เอกสาร TQF สาธารณะ" />
        </h2>
        <div className="services-document-state">
          {available ? (
            <FileText size={30} strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <CircleAlert size={30} strokeWidth={1.6} aria-hidden="true" />
          )}
          <div>
            <h3>
              {available ? "ยังไม่มีเอกสารสาธารณะ" : "ไม่สามารถโหลดเอกสารสาธารณะได้"}
            </h3>
            <p>{documents.message}</p>
            <a className="text-link" href={site.smartUrl}>
              <T text="ไปที่พอร์ทัล SCI SMART" />
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="services-source">
          <p>
            <a href={documents.source}>
              <T text="แหล่งข้อมูล TQF สาธารณะ" />
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </p>
          {documents.checkedAt && (
            <p>
              <T text="ตรวจรูปแบบข้อมูลเมื่อ" />{" "}
              <time dateTime={documents.checkedAt}>
                {new Intl.DateTimeFormat("th-TH", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Bangkok",
                }).format(new Date(documents.checkedAt))}{" "}
                <T text="น." />
              </time>{" "}
              <T text="· อาจเป็นแคช ไม่ใช่เวลาอัปเดตเอกสารต้นทาง" />
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
