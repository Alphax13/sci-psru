import { T } from "@/components/language";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LiveCatalog } from "@php/components/directories";
import "@/app/programs/programs.css";
export const metadata = { title: "หลักสูตรและการศึกษา" };
export default function Page() {
  return (
    <main className="container programs-page" id="main" tabIndex={-1}>
      <nav className="program-breadcrumb" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">
          <T text="หน้าแรก" />
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <span aria-current="page">
          <T text="หลักสูตร" />
        </span>
      </nav>
      <header className="catalog-heading">
        <div className="section-label">FIND YOUR PATH</div>
        <h1>
          <T text="ค้นพบเส้นทางที่เป็นคุณ" />
        </h1>
        <p>
          <T text="สำรวจข้อมูลหลักสูตรจากแหล่งทางการของคณะ" />
        </p>
      </header>
      <Suspense>
        <LiveCatalog />
      </Suspense>
    </main>
  );
}
