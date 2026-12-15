import { T } from "@/components/language";
import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container section prose">
      <h1>
        <T text="ไม่พบหน้าที่ต้องการ" />
      </h1>
      <p>
        <T text="หน้าที่คุณกำลังค้นหาอาจถูกย้าย กรุณากลับหน้าแรกหรือใช้เมนูหลัก" />
      </p>
      <Link className="button" href="/">
        <T text="กลับหน้าแรก" />
      </Link>
    </main>
  );
}
