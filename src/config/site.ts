import type { SiteConfig } from "@/types/content";
export const official = "https://science.psru.ac.th";
// Linked by the faculty's public-information O9 Social Network page.
export const facebookPageUrl = "https://www.facebook.com/science.psru.ac.th/";
function restrictedUrl(
  value: string | undefined,
  fallback: string,
  hosts: string[],
) {
  try {
    const url = new URL(value || fallback);
    return url.protocol === "https:" &&
      hosts.includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port
      ? url.href
      : fallback;
  } catch {
    return fallback;
  }
}
export const researchPortal = new URL(
  restrictedUrl(
    process.env.RESEARCH_PORTAL_URL,
    "https://sci-tech-research-portal.vercel.app/",
    ["sci-tech-research-portal.vercel.app"],
  ),
).origin;
export const site: SiteConfig = {
  name: "คณะวิทยาศาสตร์และเทคโนโลยี",
  university: "มหาวิทยาลัยราชภัฏพิบูลสงคราม",
  locale: "th-TH",
  timeZone: "Asia/Bangkok",
  wordpressUrl: restrictedUrl(process.env.WORDPRESS_URL, official, [
    "science.psru.ac.th",
  ]).replace(/\/$/, ""),
  admissionUrl: restrictedUrl(
    process.env.ADMISSION_URL,
    "https://reg.psru.ac.th/",
    ["reg.psru.ac.th"],
  ),
  smartUrl: restrictedUrl(
    process.env.SMART_PORTAL_URL,
    "https://sciplatform.psru.ac.th/",
    ["sciplatform.psru.ac.th"],
  ),
};
export const navigation = [
  { label: "หน้าแรก", href: "/#main" },
  { label: "เกี่ยวกับคณะ", href: "/#about" },
  { label: "บุคลากร", href: "/personnel" },
  { label: "หลักสูตร", href: "/programs" },
  { label: "วิจัย", href: "/research" },
  { label: "ข่าวสาร", href: "/news" },
  { label: "บริการดิจิทัล", href: "/services" },
  { label: "ติดต่อเรา", href: "/contact" },
];
export const aboutNavigation = [
  { label: "ประวัติความเป็นมา", href: "/about/history" },
  { label: "วิสัยทัศน์/พันธกิจ/ปรัชญา", href: "/about/vision" },
  { label: "โครงสร้างองค์กร", href: "/about/structure" },
  { label: "ตราสัญลักษณ์", href: "/about/symbol" },
  { label: "คณะกรรมการ", href: "/about/board" },
  { label: "ข้อมูลสาธารณะ", href: "/public-information" },
];
export const importantLinks = [
  { label: "ข่าวประชาสัมพันธ์", href: "/news?category=8" },
  { label: "ข้อมูลสาธารณะ / ความโปร่งใส", href: "/public-information" },
  { label: "ข่าวจัดซื้อจัดจ้าง", href: "/news?category=10" },
  { label: "ข่าวรับสมัครงาน", href: "/news?category=11" },
  { label: "สื่อเผยแพร่", href: "/news?category=15" },
  { label: "ดาวน์โหลดเอกสาร", href: "/downloads" },
];
