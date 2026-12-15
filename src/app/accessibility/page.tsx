import { T } from "@/components/language";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicationConfig } from "@/config/publication";
export const metadata: Metadata = {
  title: "การเข้าถึงเว็บไซต์",
  ...(getPublicationConfig().indexable
    ? { alternates: { canonical: "/accessibility" } }
    : {}),
};
export default function Accessibility() {
  return (
    <main id="main" className="container section prose" tabIndex={-1}>
      <h1>
        <T text="การเข้าถึงเว็บไซต์" />
      </h1>
      <p>
        <T text="เว็บไซต์นี้ออกแบบให้ใช้งานด้วยแป้นพิมพ์และโปรแกรมอ่านหน้าจอ โดยตั้งเป้าตาม WCAG 2.2 ระดับ AA ผลการทดสอบและข้อจำกัดที่พบอยู่ระหว่างการประเมินก่อนเผยแพร่" />
      </p>
      <h2>
        <T text="การใช้งานด้วยแป้นพิมพ์" />
      </h2>
      <p>
        <T text="ใช้ Tab และ Shift+Tab เพื่อย้ายโฟกัส Enter เพื่อเปิดลิงก์ และ Escape เพื่อปิดเมนูมือถือ มีลิงก์ข้ามไปยังเนื้อหาหลักที่จุดเริ่มต้นของหน้า" />
      </p>
      <h2>
        <T text="แจ้งปัญหาการเข้าถึง" />
      </h2>
      <p>
        <T text="หากพบเนื้อหาหรือบริการที่เข้าถึงไม่ได้ โปรดแจ้งหน้าที่พบปัญหา อุปกรณ์ และเบราว์เซอร์ ผ่าน" />{" "}
        <Link href="/contact">
          <T text="ช่องทางติดต่อคณะ" />
        </Link>
      </p>
      <p>
        <T text="เอกสารและบริการภายนอกอยู่ภายใต้การดูแลของเว็บไซต์ต้นทาง" />
      </p>
      <Link className="text-link" href="/">
        <T text="กลับหน้าแรก" />
      </Link>
    </main>
  );
}
