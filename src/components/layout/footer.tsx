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
              รู้จักคณะวิทยาศาสตร์
              <br />
              และเทคโนโลยี
            </h2>
            <p>{site.university}</p>
            <Link className="text-link" href="/about/history">
              เรื่องราวของคณะ
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h3>ติดต่อคณะ</h3>
            <address>
              <p>
                <MapPin size={19} aria-hidden="true" />
                156 หมู่ 5 ตำบลพลายชุมพล อำเภอเมือง
                <br />
                จังหวัดพิษณุโลก 65000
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
              ข้อมูลติดต่อและแผนที่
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
                {site.name}
                <br />
                {site.university}
              </p>
              <small>
                Faculty of Science and Technology
                <br />
                Pibulsongkram Rajabhat University
              </small>
            </div>
            <div>
              <h3>สำรวจคณะ</h3>
              <Link href="/about/vision">วิสัยทัศน์และพันธกิจ</Link>
              <Link href="/programs">หลักสูตรและการศึกษา</Link>
              <Link href="/personnel">บุคลากร</Link>
              <Link href="/research">วิจัยและนวัตกรรม</Link>
              <Link href="/gallery">ภาพกิจกรรม</Link>
              <Link href="/accessibility">การเข้าถึงเว็บไซต์</Link>
            </div>
            <div>
              <h3>ข้อมูลและประกาศ</h3>
              {importantLinks.map((l) => (
                <a href={l.href} key={l.href}>
                  {l.label}
                </a>
              ))}
            </div>
            <div>
              <h3>บริการและเครือข่าย</h3>
              <a href={site.admissionUrl}>
                รับสมัครนักศึกษา
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href={site.smartUrl}>
                SCI SMART
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <Link href="/services">บริการดิจิทัลและเอกสารสาธารณะ</Link>
              <a href="https://research.psru.ac.th/">สถาบันวิจัยและพัฒนา</a>
              <Link href="/publications">จุลสารคณะ</Link>
              <Link href="/learning-media">สื่อการเรียนรู้</Link>
              <a href={facebookPageUrl}>Facebook คณะ</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear() + 543} {site.name}
            </span>
            <span>SCI PSRU Website V2.0 · Modern Digital Faculty</span>
          </div>
        </div>
      </footer>
    </>
  );
}
