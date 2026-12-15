# ระยะเสริมหลัง Phase 1–5 — ความพร้อมก่อนเผยแพร่

13 ธันวาคม 2569: ผู้ใช้สั่งให้เดินหน้าระยะถัดไป จึงดำเนินงาน hardening/QA ภายในโปรเจกต์ ไม่มี Phase6 ที่กำหนดโดย AGENTS.md และไม่ถือเป็นคำอนุญาต deploy

อ่าน AGENTS.md, README, ROADMAP, integration adapters, routes, dependencies และผล git status แล้ว (ยังไม่มี Git repository) คง UI/ข้อมูลเดิมและการนำระบบรายงานความสะอาดออก

## ปัญหาที่ตรวจพบและไฟล์ที่จะปรับ

1. WordPress ใช้ response.json() ไม่มี body byte limit ขณะที่ research/SMART มี reader ของตนเอง: เพิ่ม bounded response reader ที่ทดสอบ stream และย้าย adapters มาใช้ร่วมกัน จำกัด WP/research 2MB และ TQF256KB รวมการตรวจ Content-Length/ชนิดข้อมูล
2. SITE_URL/SITE_INDEXABLE ตรวจหลายแห่งและใช้ truthiness จึงอาจ crash หรือให้ canonical/robots/header ไม่ตรงกัน: สร้าง publication config ที่ตรวจ HTTPS public origin และให้ preview/noindex เมื่อค่าไม่ถูกต้อง พร้อมใช้ใน metadata/robots/sitemap/security header
3. เพิ่มคำสั่งตรวจ release configuration แบบ read-only และคู่มือก่อนเผยแพร่ โดยระบุข้อรับรองข้อมูล/สิทธิ์/API ที่ยังค้าง ไม่ทำให้เครื่องมือตัดสินแทนเจ้าของข้อมูล
4. ตรวจ browser flow: previewโหลด → เมนู/filtersทำงาน → upstreamผิดรูปแบบไม่สร้างข้อมูล; ทดสอบwidth320/375/768/1024/1440 และ automated accessibility ตามเดิม เพิ่มกรณี metadata/invalidconfig และ reader failure

ไม่เพิ่มข้อมูลทางการ ไม่เพิ่ม feature ภายใน SCI SMART ไม่เปลี่ยน WordPress/live settings ไม่ deploy และไม่อ้างว่าเป็น production approved
