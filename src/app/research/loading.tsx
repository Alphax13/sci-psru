export default function ResearchLoading() {
  return (
    <main className="container research-page" id="main" aria-busy="true">
      <header className="research-page-heading">
        <div>
          <h1>วิจัยและนวัตกรรม</h1>
          <p role="status">กำลังโหลดข้อมูลสาธารณะจากพอร์ทัลคณะ…</p>
        </div>
      </header>
      <div className="publication-grid" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div className="publication-card" key={i}>
            <div className="skeleton" />
          </div>
        ))}
      </div>
    </main>
  );
}
