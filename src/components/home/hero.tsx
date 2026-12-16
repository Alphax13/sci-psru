import { T, HeroTitle } from "@/components/language";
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
import { ScienceOrbit } from "./science-orbit";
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
        <svg
          className="hero-traces"
          aria-hidden="true"
          viewBox="0 0 1440 600"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <g stroke="currentColor" strokeWidth="1.2">
            {[
              "M-60 540 Q185 684 422 494 T698 172 T1130 -60",
              "M-80 515 C314 750 433 452 583 450 S898 670 1110 557 S1333 460 1500 563",
              "M410 -40 C760 10 415 432 811 574 S1380 148 1500 298",
            ].map((d) => (
              <g key={d}>
                <path d={d} opacity=".26" />
                <path d={d} pathLength="100" className="trace-light" />
              </g>
            ))}
          </g>
        </svg>
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">
              <HeroTitle />
            </h1>
            <p>
              <T text="เรียนรู้ ลงมือทำ และสร้างสรรค์นวัตกรรมเพื่อสังคม" />
              <br className="desktop-break" />{" "}
              <T text="เริ่มต้นเส้นทางของคุณที่คณะวิทยาศาสตร์และเทคโนโลยี" />
              <br className="desktop-break" />{" "}
              <T text="มหาวิทยาลัยราชภัฏพิบูลสงคราม" />
            </p>
            <div className="actions">
              <ActionLink href={site.admissionUrl}>
                <T text="สมัครเรียน" />
              </ActionLink>
              <ActionLink href="/programs" secondary>
                <T text="สำรวจหลักสูตร" />
              </ActionLink>
            </div>
            <a className="hero-scroll" href="#news">
              <ArrowDown size={17} aria-hidden="true" />
              <T text="ค้นพบเรื่องราวของคณะ" />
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
              <span>
                <T text="เติบโตไปด้วยกัน ที่ SCI PSRU" />
              </span>
              <ScienceOrbit />
            </figcaption>
          </figure>
        </div>
      </section>
      <nav className="container quick-access" aria-label="เข้าถึงบริการด่วน">
        {shortcuts.map(({ title, caption, href, icon: Icon }) => (
          <a key={title} href={href}>
            <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
            <span>
              <strong>
                <T text={title} />
              </strong>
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
