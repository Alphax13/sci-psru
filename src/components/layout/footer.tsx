import { T } from "@/components/language";
import Link from "next/link";
import { ArrowUpRight, Phone, Mail, MapPin } from "lucide-react";
import { facebookPageUrl, importantLinks, site } from "@/config/site";
export function Footer() {
  return (
    <>
      <section id="contact" className="contact-section">
        <div className="container contact-grid">
          <div id="about">
            <div className="section-label">GET TO KNOW US</div>
            <h2>
              <T text="รู้จักคณะวิทยาศาสตร์" />
              <br />
              <T text="และเทคโนโลยี" />
            </h2>
            <p>
              <T text={site.university} />
            </p>
            <Link className="text-link" href="/about/history">
              <T text="เรื่องราวของคณะ" />
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h3>
              <T text="ติดต่อคณะ" />
            </h3>
            <address>
              <p>
                <MapPin size={19} aria-hidden="true" />
                <T text="156 หมู่ 5 ตำบลพลายชุมพล อำเภอเมือง" />
                <br />
                <T text="จังหวัดพิษณุโลก 65000" />
              </p>
              <a href="tel:+6655267054">
                <Phone size={18} aria-hidden="true" />0 5526 7054
              </a>
              <a href="mailto:scitech@psru.ac.th">
                <Mail size={18} aria-hidden="true" />
                scitech@psru.ac.th
              </a>
            </address>
            <Link className="text-link" href="/contact">
              <T text="ข้อมูลติดต่อและแผนที่" />
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link className="footer-wordmark" href="/#main">
                SCI PSRU<span aria-hidden="true">.</span>
              </Link>
              <p>
                <T text={site.name} />
                <br />
                <T text={site.university} />
              </p>
              <small>
                Faculty of Science and Technology
                <br />
                Pibulsongkram Rajabhat University
              </small>
            </div>
            <div>
              <h3>
                <T text="สำรวจคณะ" />
              </h3>
              <Link href="/about/vision">
                <T text="วิสัยทัศน์และพันธกิจ" />
              </Link>
              <Link href="/programs">
                <T text="หลักสูตรและการศึกษา" />
              </Link>
              <Link href="/personnel">
                <T text="บุคลากร" />
              </Link>
              <Link href="/research">
                <T text="วิจัยและนวัตกรรม" />
              </Link>
              <Link href="/gallery">
                <T text="ภาพกิจกรรม" />
              </Link>
              <Link href="/accessibility">
                <T text="การเข้าถึงเว็บไซต์" />
              </Link>
            </div>
            <div>
              <h3>
                <T text="ข้อมูลและประกาศ" />
              </h3>
              {importantLinks.map((l) => (
                <a href={l.href} key={l.href}>
                  <T text={l.label} />
                </a>
              ))}
            </div>
            <div>
              <h3>
                <T text="บริการและเครือข่าย" />
              </h3>
              <a href={site.admissionUrl}>
                <T text="รับสมัครนักศึกษา" />
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href={site.smartUrl}>
                SCI SMART
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <Link href="/services">
                <T text="บริการดิจิทัลและเอกสารสาธารณะ" />
              </Link>
              <a href="https://research.psru.ac.th/">
                <T text="สถาบันวิจัยและพัฒนา" />
              </a>
              <Link href="/publications">
                <T text="จุลสารคณะ" />
              </Link>
              <Link href="/learning-media">
                <T text="สื่อการเรียนรู้" />
              </Link>
              <a href={facebookPageUrl}>
                <T text="Facebook คณะ" />
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear() + 543} <T text={site.name} />
            </span>
            <span>SCI PSRU Website V2.0 · Modern Digital Faculty</span>
          </div>
        </div>
      </footer>
    </>
  );
}
