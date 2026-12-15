import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  Users,
  BriefcaseBusiness,
  FlaskConical,
  PanelsTopLeft,
} from "lucide-react";
import { ActionLink } from "@/components/ui/links";
import { site } from "@/config/site";
const shortcuts = [
  {
    title: "สมัครเรียน",
    caption: "ADMISSIONS",
    href: site.admissionUrl,
    icon: GraduationCap,
  },
  { title: "หลักสูตร", caption: "PROGRAMS", href: "/programs", icon: BookOpen },
  {
    title: "บริการนักศึกษา",
    caption: "STUDENT SERVICES",
    href: "https://reg.psru.ac.th/",
    icon: Users,
  },
  {
    title: "บริการบุคลากร",
    caption: "STAFF SERVICES",
    href: "/services",
    icon: BriefcaseBusiness,
  },
  {
    title: "งานวิจัย",
    caption: "RESEARCH",
    href: "/research",
    icon: FlaskConical,
  },
  {
    title: "SCI SMART",
    caption: "DIGITAL FACULTY",
    href: site.smartUrl,
    icon: PanelsTopLeft,
  },
];
export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">
              สร้าง<span>อนาคต</span>ด้วย
              <br className="hero-break" />
              วิทยาศาสตร์
              <br />
              และเทคโนโลยี
            </h1>
            <p>
              เรียนรู้ ลงมือทำ และสร้างสรรค์นวัตกรรมเพื่อสังคม
              <br className="desktop-break" />{" "}
              เริ่มต้นเส้นทางของคุณที่คณะวิทยาศาสตร์และเทคโนโลยี
              <br className="desktop-break" /> มหาวิทยาลัยราชภัฏพิบูลสงคราม
            </p>
            <div className="actions">
              <ActionLink href={site.admissionUrl}>สมัครเรียน</ActionLink>
              <ActionLink href="/programs" secondary>
                สำรวจหลักสูตร
              </ActionLink>
            </div>
            <a className="hero-scroll" href="#news">
              <ArrowDown size={17} aria-hidden="true" />
              ค้นพบเรื่องราวของคณะ
            </a>
          </div>
          <figure className="hero-media">
            <div className="hero-photo">
              <Image
                src="/images/4411.jpg"
                alt="บัณฑิตในชุดครุยชูใบปริญญาหน้าอาคาร จากเว็บไซต์คณะวิทยาศาสตร์และเทคโนโลยี"
                fill
                sizes="(max-width: 767px) 100vw, 50vw"
                priority
                className="object-cover"
              />
            </div>
            <figcaption>
              <span>เติบโตไปด้วยกัน ที่ SCI PSRU</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <nav className="container quick-access" aria-label="เข้าถึงบริการด่วน">
        {shortcuts.map(({ title, caption, href, icon: Icon }) => (
          <a key={title} href={href}>
            <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
            <span>
              <strong>{title}</strong>
              <small>{caption}</small>
            </span>
            <ArrowUpRight
              className="quick-arrow"
              size={15}
              aria-hidden="true"
            />
          </a>
        ))}
      </nav>
    </>
  );
}
