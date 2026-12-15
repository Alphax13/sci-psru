import { T } from "@/components/language";
import Link from "next/link";
export default function ProgramNotFound() {
  return (
    <main id="main" className="container programs-page">
      <div className="catalog-empty">
        <h1>
          <T text="ไม่พบหลักสูตรที่ต้องการ" />
        </h1>
        <p>
          <T text="รายการนี้ไม่มีอยู่ในชุดข้อมูลหลักสูตรที่ตรวจสอบแล้ว" />
        </p>
        <Link href="/programs" className="button">
          <T text="กลับหน้าหลักสูตร" />
        </Link>
      </div>
    </main>
  );
}
