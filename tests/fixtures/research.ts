// Synthetic parser fixtures only; never imported by production source.
export const fixtureId = "cmtest00000000000000000001";
export const researchForm =
  '<h1>ค้นหาผลงานวิจัย</h1><form action="/research" method="GET"><input name="q"><select name="year"><option value="">ทุกปี</option><option value="2026">2026</option><option value="2025">2025</option></select><select name="index"><option value="">ทุกฐานข้อมูล</option><option value="TCI1">TCI กลุ่ม 1</option><option value="OTHER">อื่นๆ</option></select></form>';
export const fixtureCard = `<a href="/research/${fixtureId}"><div><span>TCI กลุ่ม 1</span><span>2026</span></div><h3>Fixture research &amp; science</h3><p>Fixture Journal</p><div>Student Secret Name / private@example.invalid</div></a>`;
export const researchFixture = `${researchForm}${fixtureCard}<a href="/research?page=1">1</a><a href="/research?page=2">ถัดไป</a>`;
export const researchEmpty = `${researchForm}<h3>ไม่พบผลงานวิจัย</h3>`;
export const researchStreamed = `${researchForm}<template id="P:0"></template><div hidden id="S:0"><a href="/research/${fixtureId}"><div><span>TCI กลุ่ม 1</span><span><svg><template id="P:2"></template></svg>2026</span></div><template id="P:1"></template><p>Fixture Journal</p></a></div><script>$RS("S:0","P:0")</script><div hidden id="S:1"><h3>Streamed fixture</h3></div><script>$RS("S:1","P:1")</script><svg aria-hidden="true" style="display:none" id="S:2"><path d="M1 2"/></svg><script>$RS("S:2","P:2")</script><script>globalThis.researchFixtureExecuted=true</script>`;
