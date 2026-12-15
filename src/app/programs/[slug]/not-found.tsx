import Link from "next/link";
export default function ProgramNotFound() {
  return (
    <main id="main" className="container programs-page">
      <div className="catalog-empty">
        <h1>ไม่พบหลักสูตรที่ต้องการ</h1>
        <p>รายการนี้ไม่มีอยู่ในชุดข้อมูลหลักสูตรที่ตรวจสอบแล้ว</p>
        <Link href="/programs" className="button">
          กลับหน้าหลักสูตร
        </Link>
      </div>
    </main>
  );
}
