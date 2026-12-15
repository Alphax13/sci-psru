import { T } from "@/components/language";
export default function ProgramsLoading() {
  return (
    <main id="main" className="container programs-page" aria-busy="true">
      <header className="catalog-heading">
        <h1>
          <T text="ข้อมูลหลักสูตร" />
        </h1>
        <p role="status">
          <T text="กำลังโหลดข้อมูลหลักสูตรที่ตรวจสอบแล้ว…" />
        </p>
      </header>
      <div className="catalog-grid" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div className="catalog-card" key={i}>
            <div className="skeleton" />
          </div>
        ))}
      </div>
    </main>
  );
}
