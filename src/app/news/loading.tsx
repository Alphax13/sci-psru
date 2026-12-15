import { T } from "@/components/language";
export default function NewsLoading() {
  return (
    <main className="container news-archive" id="main" aria-busy="true">
      <div className="archive-header">
        <h1>
          <T text="ข่าวสารและกิจกรรม" />
        </h1>
        <p role="status">
          <T text="กำลังโหลดข่าวจากเว็บไซต์คณะ…" />
        </p>
      </div>
      <div className="archive-grid" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div className="archive-loading-card" key={i}>
            <div className="skeleton" />
            <div className="archive-loading-line" />
            <div className="archive-loading-line short" />
          </div>
        ))}
      </div>
    </main>
  );
}
