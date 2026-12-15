import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container section prose">
      <h1>ไม่พบหน้าที่ต้องการ</h1>
      <p>หน้าที่คุณกำลังค้นหาอาจถูกย้าย กรุณากลับหน้าแรกหรือใช้เมนูหลัก</p>
      <Link className="button" href="/">
        กลับหน้าแรก
      </Link>
    </main>
  );
}
