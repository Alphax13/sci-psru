# Phase 5 — SCI SMART Integration

ตรวจสอบ 13 ธันวาคม 2569 (Asia/Bangkok) ก่อนพัฒนา: อ่าน AGENTS.md, README, dependencies, routes, adapter เดิม, assets และผล git status (โฟลเดอร์นี้ไม่มี Git repository) ไม่มี AGENTS.md เพิ่มใน src/docs/tests

## หลักฐานและขอบเขต

- GET https://sciplatform.psru.ac.th/ ตอบ 307 ไป `/login?next=%2F` โดยไม่ตามไปเข้าสู่ระบบ
- GET https://sciplatform.psru.ac.th/api/public/tqf/documents ตอบ 200 application/json โดยไม่ใช้ cookies/credentials; Access-Control-Allow-Origin: *
- Response ที่ตรวจได้จริง: `{"data":[],"pagination":{"page":1,"pageSize":20,"totalItems":0,"totalPages":1}}`
- ยืนยันได้เฉพาะ empty response contract ยังไม่มีหลักฐาน schema ของเอกสาร, published flag, URL download และการอนุญาต reuse อย่างเป็นทางการ จึงยังไม่แสดงรายการ non-empty จนกว่าจะยืนยันกับเจ้าของระบบ ไม่เดา field/status และไม่เรียก endpoint ภายใน
- รายชื่อบริการ 5 รายการสืบต่อจากรายการที่กำหนดในโปรเจกต์ เป็น directory ผ่าน portal เท่านั้น ไม่อ้างว่าได้ตรวจการเปิดใช้งานราย module ไม่มีระบบรายงานความสะอาด

## ไฟล์และแนวทาง

- `/services`: หน้ารวมบริการแบบ open directory, portal CTA, เอกสาร TQF สาธารณะ empty/unavailable และ source/freshness
- `src/lib/integrations/smart.ts`: server-only fixed endpoint, timeout, cache, response size limit, schema validation, fail closed สำหรับรายการที่ schema ยังไม่ยืนยัน
- แยก schema ไว้ `src/lib/validation/smart.ts`; normalized document contract เป็น `never` จนกว่าจะตรวจรายการจริงและสิทธิ์ ไม่สร้าง sample documents ใน runtime
- navigation/home/footer/sitemap เชื่อมหน้าบริการใหม่ คง portal links ของแต่ละบริการ
- unit/adapter และ Playwright responsive/a11y/security/entry flow; README, INTEGRATION, ROADMAP, QA, DESIGN พร้อมหลักฐานภาพ

## แนวทางภาพ

สืบต่อ typography/สี/identity จากเว็บไซต์เดิม: white/navy/gold, heading 44px desktop, navy portal band, open service rows กับ divider, pale-gray documents state; mobile ยุบเป็นแนวตั้ง ไม่มีกราฟ/ภาพจำลองข้อมูล/สถานะโมดูล/metrics

ไม่แก้ระบบ login, ไม่มี SSO, ไม่มี proxy, ไม่มี private credentials, ไม่ deploy
