# Phase 2 — ขอบเขตและแผนดำเนินงาน

ผู้ใช้สั่งเริ่มเฟสถัดไปหลัง Phase1 และนำ Cleanliness Report ออก จึงทำ Smart News Center ตามลำดับ AGENTS.md โดยไม่ขยายไป Phase3

ตรวจ repository แล้วเป็น Next16.5.1 App Router / React19 / strict TypeScript / Tailwind4 มี public WordPress adapter สำหรับหน้าแรก แต่ยังไม่มีหน้ารวมข่าว ไม่มี Git repository จึงไม่สามารถรายงาน git diff ได้

ตรวจ GET สาธารณะต้นทางซ้ำ: posts page1/page2 คืน200และIDคนละชุด มี X-WP-Total/X-WP-TotalPages; categoriesคืน200; page9999คืน400พร้อมcode rest_post_invalid_page_number. ไม่มีการล็อกอินหรือแก้เว็บไซต์เดิม

ไฟล์ที่วางแผน: app/news/page.tsx, loading.tsx, layout.tsx + news styles; features/news/query.ts + server components; ขยาย integrations/wordpress.ts และ types/content.ts; เชื่อม navigation/home/footer ไป /news; เพิ่ม unit/adapter/browser tests; อัปเดต README, INTEGRATION, ROADMAP และ QA

ใช้ GET form และ query params q/category/page เพื่อค้นหา กรอง และแบ่งหน้าจาก WordPress ฝั่งserver ทั้งหมด ไม่กรองเฉพาะข่าวที่โหลดอยู่ ไม่ตั้ง unrestricted proxy. แต่ละข่าวเปิด original URL ที่ผ่าน allowlist จึงยังไม่จำเป็นต้องแสดง rich HTMLหรือสร้างรายละเอียดซ้ำ. ใช้ plain-text sanitation เดิม มี empty/unavailable/out-of-range/loading states และที่มาข้อมูล/เวลาvalidate

ดีไซน์ต่อจากหน้าแรกสีwhite/navy/gold/localfonts/cardradius16px ที่ผู้ใช้เลือก ไม่เพิ่มข่าวสมมติหรือmetrics. Production indexingปิดตามเดิม, query results noindex เพื่อไม่สร้าง search duplicate; canonical /news เมื่อโดเมนผ่านอนุมัติเท่านั้น
