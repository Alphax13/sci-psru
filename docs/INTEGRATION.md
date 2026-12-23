# การเชื่อมต่อและผลตรวจแหล่งข้อมูล

## Laravel CMS บน /sci-api/api/v1

คำสั่งเขียนต้องมีเซสชันผู้ดูแลและ CSRF ใช้ POST admin/content/{section}/new พร้อม revision=0 หรือใช้รหัสเดิมและ revision ปัจจุบันเมื่อแก้ไข ส่ง POST admin/remove/{section}/{code} พร้อม revision เพื่อลบ หมวดข่าวส่ง previous เป็นชื่อเดิมด้วย บันทึกหมวดผ่าน admin/categories และไฟล์ผ่าน admin/downloads แยกกัน เมื่อข้อมูลเปลี่ยนจะตอบ 409 ให้โหลดรายการใหม่ การลบหมวดที่มีข่าวผูกอยู่ตอบ 422

ข่าว WordPress ใช้ POST admin/wordpress/{id} โดย id เป็นลบ ส่ง title, excerpt และ revision หรือ remove=1 พร้อม revision ตัวอย่างผลสำเร็จคือ {"ok":true} ระบบเก็บการเปลี่ยนแปลงแยกจากแคชต้นทางใน faculty_content ไม่มีการเขียนกลับไปยัง WordPress หรือ Facebook

GET site ส่ง services.items สำหรับพอร์ทัล และ universityServices สำหรับลิงก์มหาวิทยาลัยสี่รายการจากผู้ดูแลและรายการที่เพิ่มเอง e-Document เป็น HTTP ตามที่ได้รับ ยังไม่ได้ยืนยัน HTTPS หรือทดสอบเข้าสู่ระบบภายนอก


## ไฟล์ดาวน์โหลด

ใช้รหัสจากชื่อไฟล์เดิมในหน้า 1000 และ UUID สำหรับไฟล์ใหม่ เก็บชื่อ หมวด สถานะ ขนาดและนามสกุลใน section `downloads` พร้อม revision ตรวจการแก้ไขพร้อมกัน บันทึกประวัติใน audit ข้อมูลของสองระบบแยกกัน ไม่ต้องเปลี่ยน schema

- Next.js ใช้ POST `/admin/downloads` พร้อมคุกกี้แอดมินและตรวจ origin เก็บไฟล์ใน SQLite section `download_files` และอ่านผ่าน GET `/api/downloads/{code}`
- Laravel ใช้ POST `/api/v1/admin/downloads` พร้อมเซสชันและ CSRF เก็บไฟล์ใน faculty_settings ชื่อ `download:{code}` อ่านผ่าน GET `/api/v1/downloads/{code}` ใต้ prefix ของ API รายการสาธารณะมากับ site ส่วนรายการทั้งหมดอยู่ใน admin?section=downloads
- ส่ง multipart ด้วย code, revision, title, category, file และ published=1 เมื่อเผยแพร่ ใช้ remove=1 เพื่อลบไฟล์ใหม่ การอ่านไฟล์ที่ซ่อนคืน 404 การซ่อนเอกสารเดิมมีผลเฉพาะรายการ ไฟล์ static ยังเป็นสาธารณะ การตรวจลายเซ็นไฟล์ไม่ได้สแกนมัลแวร์

## ข่าวใน Laravel วันที่ 16 ธันวาคม 2569

WordPressNews อ่าน GET สาธารณะจาก https://science.psru.ac.th/wp-json/wp/v2/posts โดยใช้ status=publish, per_page=100, page และ _embed=wp:featuredmedia,wp:term ไม่ส่ง credential ไม่ตาม redirect ตรวจ X-WP-TotalPages จำกัด 10 หน้า 4 MiB ต่อหน้า timeout 12 วินาทีต่อครั้งและงบรวมประมาณ 24 วินาที ข้ามข่าว protected และลิงก์นอกโดเมน ดึง title/excerpt เป็นข้อความ date_gmt เป็น UTC และภาพจาก uploads เท่านั้น ใช้ id ติดลบในรายการเพื่อแยกจาก CMS เช่น -4920 เปิด /news/detail/?id=-4920 ผ่าน API /sci-api/api/v1/news/-4920 ซึ่งอ่าน GET /wp-json/wp/v2/posts/4920?_fields=id,status,content เฉพาะข่าวสาธารณะในรายการ ตรวจรหัสและ content.protected ก่อนแปลงเป็นข้อความและองค์ประกอบที่อนุญาต แคชตาม CONTENT_REVALIDATE_SECONDS จำกัด 4 MiB และ 12 วินาที ไม่ตาม redirect และไม่ส่งข้อมูลรับรอง รูปและเอกสารยังอ้างอิงต้นทาง

FacultyStore รวมตามวันที่กับ CMS เฉพาะ published ที่ site/news/categories โดยอิงรหัสหมวดเดิมของคณะ หมวด 7 คือวิจัย ค้น WordPress จากชื่อและคำย่อ CMS จากชื่อและเนื้อหา เก็บแคชเฉพาะข้อมูลแสดงผลตาม CONTENT_REVALIDATE_SECONDS ปกติ 900 วินาที เมื่อขัดข้องลองอีกครั้งหลัง 60 วินาที ใช้ผลเดิมได้สูงสุด 48 ชั่วโมงพร้อม checkedAt และ message ไม่คัดลอกลงตารางบทความ ตรวจจริงพบ 108 ข่าว 14 ข่าววิจัย ยังต้องยืนยัน routing บน cPanel เมื่อเปลี่ยนเว็บ

รุ่น Next.js ใช้ src/lib/integrations/public-news.ts อ่าน WordPress โดยตรงตามข้อกำหนดเดียวกัน เก็บแคชในหน่วยความจำเซิร์ฟเวอร์ รวมผลเฉพาะการแสดงหน้าสาธารณะ ไม่ต้องเปิด Laravel ควบคู่ ใช้ WORDPRESS_NEWS_ENABLED=false เพื่อทดสอบ SQLite อย่างเดียว

## Static frontend + Laravel/PHP ตาม ETMS — 15 ธันวาคม 2569

ตรวจ E:/PSRU-ETMS แบบอ่านอย่างเดียว พบวิธี cPanel เป็น NEXT_OUTPUT=export + Laravel/PHP และอัป vendor/out ผ่าน File Manager ไม่ใช่หลักฐาน Node Passenger ผู้ใช้เลือกย้าย backend เป็น PHP/Laravel อย่างชัดเจน จึงเพิ่ม frontend/ static view ที่ใช้ component/CSS เดิม, backend/ Laravel12 + MySQL, API same-origin /sci-api/api/v1 และ scripts/prepare-cpanel-deploy.ps1 ตามรูปแบบ ETMS ไม่แก้ไฟล์ ETMS

ขอบเขต: ข่าวร่าง/เผยแพร่/คลัง/หมวดหลายค่า/ภาพ, auth session HttpOnly+CSRF+rate limit, optimistic revisions, บุคลากร/ภาพ/หน้าคณะ/หลักสูตร/บริการ/Facebook/album/audit, public research list parser fixed origin และ TQF fail-closed, Facebook sync + cPanel Cron ตัวเลือก ไม่มี live migrations/deploy/การเปลี่ยน WordPress

ข้อแตกต่างจาก Node: frontend ไม่มี runtime SSR, ข้อมูลล่าสุดโหลดจาก PHP API; ข่าวใหม่อ่านที่ /news/detail/?id=... และมีกฎ redirect URLเก่าให้ merge; MySQL credentials/APP_KEY/admin bcrypt อยู่ backend/.env นอก public_html ไม่ใช้ CMS_ADMIN_HASH เก่า ข้อมูลเดิม export read-only แยกเป็น private SQL/media ไม่รวม sessions/passwords ลงแพ็ก ชุดฐานเริ่มต้นมีเฉพาะ verified repository snapshots ไม่อ่านฐานงานจริงอัตโนมัติ

แพ็กเกจออกแบบแยก website/, sci-api/, public-sci-api/, database-initial.sql, env example และ README-UPLOAD ไม่มี .env จริง/node_modules/Node native runtime/DBfile ต้องให้เจ้าของตรวจ PHPextensions/MySQL/Apache routing จริงก่อนสลับ รายละเอียด DEPLOYMENT.md ผลทดสอบ QA.md

## cPanel Standalone — 15 ธันวาคม 2569

ขอบเขตใหม่ตามผู้ใช้: Passenger, /web/science/apps/sci-website-v2, Production, app.js, อัปโหลด ZIP ไม่ใช้ SSH และคง WordPress production ไว้ ตรวจ repository/dependencies/routes/native files แล้ว: Next16.5.1, React19.3.1, sharp0.35.6, node:sqlite; schema SQL อ่านจาก filesystem ต้อง trace/copy ไปด้วย public/.next/static ไม่ถูกคัดลอกอัตโนมัติจึงจัดเพิ่มใน packager

ไฟล์หลัก: next.config.ts output standalone + narrow native/schema includes, app.js wrapper ที่โหลด generated server.js (ไม่ใช้ custom Next server), scripts/deploy-zip.mjs/package-standalone.py/smoke-standalone.mjs, .github/workflows/cpanel-standalone.yml, GET /api/health, DEPLOYMENT.md/.env.example และ tests health/runtime guard ไม่มีการแก้ UI, API ภายนอก หรือ schema/migration ใหม่

ข้อที่ยังไม่ยืนยัน: Node รุ่นเต็มที่ Passenger ใช้, CPU architecture/glibc และสิทธิ์ filesystem ของโฮสต์จริง Workflow ปัจจุบันรองรับ Linux x64/glibc; ห้ามถือว่า build ผ่านบน Windows คือ Linux-ready package ยังไม่รัน GitHub Actions/Passenger และไม่สลับ routing ของ science.psru.ac.th

ฐาน SQLite ต้องย้าย/สำรองแยกและตั้ง CMS_DATABASE=/web/science/app-data/sci-website-v2/faculty.sqlite พร้อม parent writable ไม่รวม DB หรือ secret env ใน artifact ค่า SITE_URL/SITE_INDEXABLE ต้องสอดคล้องระหว่าง build/runtime เพราะ Next serialize config/headers; การเปลี่ยนโดเมน/indexing ต้อง rebuild Health check คืนสถานะ DB แบบ generic ไม่แสดง path/secret และไม่รับรอง upstream services

## บุคลากรและหลักสูตรใน Laravel

หน้าบุคลากรจัดหัวข้อจาก group และ section สำหรับสายวิชาการใช้สาขาวิชาบรรทัดแรกของ details ช่องตำแหน่งและระดับบันทึกเป็น position และ rank ในข้อมูลบุคลากร พร้อมสร้าง details สำหรับหน้าสาธารณะ ข้อมูลเดิมอ่านได้โดยไม่ต้องย้ายฐาน

หน้าแก้ไขหลักสูตรเดิมใช้รหัสเดียวกันใน faculty_content ส่วน programs, details และ documents โดยบันทึกพร้อมกันและตรวจ revision ของ programs ใช้ slug เดิมสำหรับหน้า static ลิงก์เอกสารที่แก้ใหม่แสดงสถานะรอตรวจสอบ ไม่ยืนยันการเปิดรับสมัครโดยอัตโนมัติ

## ข่าวหลายภาษาใน Laravel

คำขอ POST /sci-api/api/v1/admin/news รับ versions[th|en|zh-CN][title|html] เฉพาะแอดมินที่มีเซสชันและ CSRF ที่ถูกต้อง ระบบกรอง HTML ด้วย HTMLPurifier แล้วเก็บใน faculty_content หมวด news_versions ใช้ code ตรงกับรหัสข่าว บันทึกในธุรกรรมเดียวกับ faculty_articles และตรวจ revision เดิม ใช้ภาษาไทยเป็นหลักเมื่อมี หากไม่มีใช้ภาษาแรกที่กรอก ไม่แปลข้อความอัตโนมัติ API รายการข่าวเผยแพร่เฉพาะชื่อกับคำย่อในแต่ละภาษา ส่วนรายละเอียดส่งเนื้อหา HTML ที่กรองแล้วด้วย

## Facebook บน Laravel และ XAMPP — 17 ธันวาคม 2569

ทดสอบจริงกับ XAMPP แล้ว เมื่อ Meta ตอบ HTTP 400 รหัส 12 สำหรับ username ที่ /me และมี FACEBOOK_PAGE_ID เป็นตัวเลข ระบบขอ id,username,access_token สำหรับเพจที่กำหนดเท่านั้น ตรวจรหัสและชื่อเพจก่อนอ่าน published_posts โทเคนที่ได้อยู่ในหน่วยความจำเฉพาะรอบนั้น หากโทเคนต้นทางหมดอายุต้องเปลี่ยนใน backend/.env

กำหนด FACEBOOK_PAGE_ACCESS_TOKEN เฉพาะใน backend/.env และ FACEBOOK_AUTO_SYNC=true ใช้ FACEBOOK_PAGE_ID เพื่อจำกัดเพจเพิ่มเติม ระบบตรวจชื่อเพจ science.psru.ac.th และเลือกโพสต์สาธารณะจาก published_posts ใน Graph API รุ่นที่ตั้งไว้เท่านั้น ห้ามใส่โทเคนใน frontend

หน้าแรกอ่าน GET /sci-api/api/v1/facebook เมื่อเปิดหน้า ทุก 60 วินาทีขณะแท็บแสดงอยู่ และเมื่อกลับมาที่แท็บ ใน APP_ENV=local การอ่านนี้จะลองซิงก์หากถึงรอบ โดยใช้ lock ร่วมและเว้นอย่างน้อย 120 วินาที บนเซิร์ฟเวอร์ต้องตั้ง cron ให้รัน php artisan schedule:run ทุกนาทีจาก backend ระบบใช้ MySQL เก็บผลล่าสุดและเวลา checkedAt เมื่อดึงไม่สำเร็จจะคงรายการเดิมและระบุ failed การดึงเป็นรอบไม่รับประกันเวลาเผยแพร่ทันที

## Facebook sync รุ่น SQLite — 15 ธันวาคม 2569

คง server-only Graph adapter เดิม ใช้ Page token ผ่าน Authorization header, ตรวจ Page ID/username เทียบเพจคณะ และอ่าน published_posts จำกัด10รายการ ตรวจ schema/URL/สถานะ published, hidden และ privacy ก่อนลง SQLite; ไม่เพิ่ม endpoint หรือสิทธิ์ใหม่ รูปอ่านเฉพาะ HTTPS subdomains ของ fbcdn.net พร้อม timeout/byte/pixel limits แล้วแปลงเป็น local WebP

แก้ชนิดข้อมูล updates ให้ strict TypeScript ผ่าน และแก้ successful empty response: เมื่อ API ยืนยันสำเร็จแต่ไม่มีโพสต์สาธารณะที่ผ่านเงื่อนไข ให้ตั้งโพสต์เก่า inactive ถอนรูปใน SQLite บันทึก result=empty/count=0 และ checkedAt ใหม่ใน transaction เดียว เหมือนการแทน snapshot ปกติ ต่างจาก outage/schema/access failure ซึ่งคง snapshot ที่ตรวจไว้และบันทึก error ไม่เปลี่ยน freshness เป็นสำเร็จ

ทดสอบด้วย fixtures และฐานชั่วคราวเท่านั้น ยังไม่ยืนยัน Graph API contract/version และสิทธิ์ด้วยบัญชีจริงในรอบนี้ ต้องให้เจ้าของ Page ตรวจสิทธิ์ก่อนเปิด auto-sync ห้ามใส่ token ใน client/git คู่มือการตั้งค่าอยู่ CMS.md/.env.example ส่วน public research/TQF contract ยังมีข้อจำกัดตามบันทึกเดิม ไม่แสดงรายการเอกสารที่ยังไม่ยืนยัน

## 15 ธันวาคม 2569 — เปลี่ยนแหล่งข้อมูลเป็น SQLite

ดู [คู่มือหลังบ้าน](CMS.md) และ schema ใน src/lib/cms/schema.sql เมื่อเปิดฐานใหม่ ระบบนำเข้ารายการจาก JSON เดิมครั้งเดียวลงตาราง content แยกตาม section และ code โดยเก็บฟิลด์เฉพาะของแต่ละรายการใน payload แบบ JSON ตรวจข้อมูลผ่าน adapter เดิมก่อนแสดงผล ไฟล์ต้นทางใช้เริ่มต้นฐานใหม่ การแก้ไฟล์เหล่านั้นจะไม่เขียนทับข้อมูลใน SQL

articles, categories และ article_categories เป็นแหล่งข่าวของเว็บ เฉพาะสถานะ published จึงแสดงได้ เว็บไม่เรียก WordPress REST API ระหว่างใช้งาน ข้อมูล WordPress ในหัวข้อเดิมด้านล่างเป็นบันทึกทางประวัติศาสตร์

เก็บสำเนาแบบอ่านอย่างเดียวจาก posts, categories และ media บนเว็บไซต์คณะ เมื่อวันที่ 15 ธันวาคม 2569 ด้วย scripts/archive-public-news.mjs และ scripts/archive-covers.mjs จากนั้น scripts/stage-news.mjs สร้างฐานตรวจทานแยก 108 ฉบับร่าง 146 ความสัมพันธ์หมวดเพิ่มเติม เก็บ HTML ต้นฉบับใน content หมวด archive แยกจากข้อความธรรมดาที่แก้ไขในหลังบ้าน ตรวจลิงก์ รูปในเนื้อหา และเอกสารแนบก่อนปิดเว็บเดิม ยังไม่ได้เปลี่ยนฐานใช้งานหรือเผยแพร่ข่าวย้อนหลัง

ลิงก์หลักฐานและไฟล์อ้างอิงเดิมบางส่วนยังอ้างถึงที่อยู่เว็บคณะ ตรวจเส้นทางก่อนปิดเว็บเก่า พอร์ทัลผลงานวิจัยและเอกสาร TQF สาธารณะยังเป็นแหล่งข้อมูลภายนอก ระบบนี้ไม่เก็บรหัสผ่าน SCI SMART หรือคัดลอกฐานงานภายใน

## การเปลี่ยน frontend โดยเก็บ WordPress

14 ธันวาคม 2569: ผู้ใช้ขอให้เว็บใหม่แทนเว็บหลัก แต่เก็บ WordPress เป็น backend และคลังเดิม พบ Meridian Node.js AI App Hosting ผ่าน UI จริง กำลังเตรียมแอปทดสอบแยกก่อน ยังไม่ยืนยัน origin/routing ที่แยก Node กับ PHP ได้ รายละเอียดอยู่ docs/CPANEL.md ห้ามส่ง `/wp-json/` กลับเข้า Next หรือทำ unrestricted proxy ต้องรักษา uploads, login/admin, permalink และระบบ ETMS เดิม

ตรวจเมื่อ 13 ธันวาคม 2569 (Asia/Bangkok) ด้วย GET สาธารณะเท่านั้น ไม่มีการล็อกอิน เปลี่ยน WordPress หรือฐานข้อมูล

## สิ่งที่พบก่อนพัฒนา

เดิมมี AGENTS.md, README.md, index.html เท่านั้น ไม่มี package.json, lockfile, routes, assets หรือ .git (`git status` แจ้ง not a git repository) ต้นแบบ HTML มีข่าวอ้างอิงแบบคงที่ ภาพ SVG และ wordmark จำลอง ไม่มี API จริง จึงเก็บ index.html เดิมไว้และเพิ่ม Next.js App Router โดยไม่ย้ายระบบที่ทำงานอยู่

เว็บไซต์ทางการมีเมนูเกี่ยวกับคณะ หลักสูตร บุคลากร ข่าวประชาสัมพันธ์/กิจกรรม/วิจัย/วิชาการ/จัดซื้อจัดจ้าง/รับสมัครงาน ภาพกิจกรรม ดาวน์โหลด สื่อเผยแพร่ และติดต่อ หน้า “ข้อมูลสาธารณะ” รวมรายการความโปร่งใส OIT ส่วนหนึ่งยังระบุอยู่ระหว่างดำเนินการ ไม่อ้างว่าข้อมูลครบหรือผ่าน ITA หน้าแรกและหน้าหลักสูตรมีจำนวนหลักสูตรไม่ตรงกัน จึงไม่คัดลอกจำนวนหรือสถิติ

## สัญญาข้อมูล

`src/types/content.ts`: NewsItem, Program, ResearchItem, SmartService, SiteConfig และ ContentResult<T> มี state `live | cached | sample | unavailable`, source, checkedAt, message. ไม่มี sample ใน runtime และไม่มีฐานข้อมูลซ้ำ ทุก field ไม่ทราบใช้ null หรือสถานะ unknown แทนศูนย์

## WordPress ข่าวและข่าววิจัย

- ยืนยัน HTTP 200 JSON: `https://science.psru.ac.th/wp-json/wp/v2/posts?per_page=4&_embed=1` และ `/wp-json/wp/v2/categories?per_page=100`
- Runtime GET `/wp-json/wp/v2/posts?per_page=6&_embed=1&status=publish`; research เพิ่ม `categories=7&per_page=3`
- ไม่ต้องใช้ authentication/API key; อ่านเฉพาะ `status=publish`; ไม่มี proxy หรือ URL จาก request ของผู้ใช้
- Zod ตรวจ schema ทุก response; id → id, title.rendered → title, excerpt.rendered → excerpt (plain text), date_gmt → UTC ISO (แสดง Asia/Bangkok), slug → slug, link → url
- `_embedded['wp:term']` taxonomy=category → categories; `_embedded['wp:featuredmedia'][0].source_url/alt_text` → image/alt; missing image → null; alt ที่ต้นทางว่างคงเป็นว่างสำหรับภาพประกอบข่าว
- sanitize-html ตัด markup/script/style; he decode entities; React render เป็น text เท่านั้น ไม่ใช้ dangerouslySetInnerHTML
- อนุญาต HTTPS science.psru.ac.th เท่านั้น ไม่มี userinfo/port; image ต้องอยู่ `/wp-content/uploads/`; redirects ถูกปฏิเสธ; Next Image remote allowlist จำกัด host/path/search
- `CONTENT_TIMEOUT_MS` default 8000 max15000; `CONTENT_REVALIDATE_SECONDS` default900 max86400; ต่อหน้า ISR revalidate900. ค่า env ปรับรอบ upstream; การปรับรอบทั้งหน้าต้องปรับ export revalidate ใน page.tsx ด้วย
- ผลสำเร็จระบุ `cached` เพราะ Next fetch/ISR อาจใช้แคช; checkedAt คือเวลาที่ adapter validate response ไม่ใช่เวลาส่ง request ถึง WordPress แน่นอน และอาจถูกเก็บใน ISR; UI แจ้งว่าอาจเป็นแคช ไม่อ้างข้อมูล real time
- ล้มเหลว/403/schema ไม่ถูกต้อง/timeout → unavailable พร้อม source link; ถ้า Next ISR เสิร์ฟหน้าที่ตรวจแล้วจากแคช อาจยังเห็นข้อมูลเดิมพร้อมเวลาตรวจ; ไม่มี fallback ข่าวที่แต่งขึ้น
- `WORDPRESS_ENABLED=false` ใช้ปิด integration เพื่อทดสอบหรือ maintenance; rebuild/clear ISR เมื่อเปลี่ยนค่านี้ใน production
- ตัวอย่าง response ที่ตรวจ: `{ "id":4920, "status":"publish", "date_gmt":"2026-08-24T03:31:39", "title":{"rendered":"…"}, "link":"https://science.psru.ac.th/news/…/", "_embedded":{"wp:term":[[{"id":9,"name":"ข่าวกิจกรรม","taxonomy":"category"}]]} }` (ตัด field และข้อความเพื่อความกระชับ)
- Category ที่ยืนยัน: 9 ข่าวกิจกรรม, 10 ข่าวจัดซื้อจัดจ้าง, 8 ข่าวประชาสัมพันธ์, 11 ข่าวรับสมัครงาน, 7 ข่าววิจัย, 1 ข่าววิชาการ, 15 สื่อเผยแพร่. News filters สร้างจากข้อมูลที่โหลดเท่านั้น

## หลักสูตร

ยืนยันหน้า https://science.psru.ac.th/program/ HTTP200 มี inline public curriculum dataset ไม่พบ API ที่มีเอกสาร จึงไม่ตั้ง endpoint สมมติ Adapter ตรวจ snapshot ที่แยกจาก UI ใน `src/config/programs.verified.json` แล้วระบุ cached + วันตรวจ + source

ชื่อ/ระดับ/ปีอ้างตามรายการล่าสุดที่มีเอกสารของต้นทาง ตัดรายการปิดหลักสูตรและรายการล่าสุดไม่มีข้อมูลออก ไม่อ้างว่าเปิดรับสมัครทุกหลักสูตร มีรายการปี2570 (ฟิสิกส์และอุปกรณ์ทางการแพทย์) ที่ต้นทางลงไว้แล้ว แต่สถานะ admissionStatus=unknown ทุกหลักสูตร ต้องตรวจประกาศรับสมัครร่วมกับกองบริการการศึกษาก่อนเปลี่ยนเป็น active/open. สถานะนี้แสดงในทุก card. จำนวนผลลัพธ์เป็นจำนวนใน snapshot เท่านั้น ไม่ใช่จำนวนเปิดรับอย่างเป็นทางการ

pdfUrl คือ Google Drive document viewer จาก `programLinks` ต้นทาง ไม่ใช่ URL PDF ที่ยืนยันชนิดไฟล์และสิทธิ์ดาวน์โหลดแล้ว จึงใช้คำว่า “เอกสาร” ไม่อ้างว่า PDF และไม่ proxy ไฟล์ รายการบัณฑิตศึกษาที่ไม่มีลิงก์ใช้ null. วันตรวจใน snapshot ใช้วันตาม client context; เวลา 00:00 เป็น timestamp สำหรับวันที่บันทึก ไม่ใช่เวลาประกาศหลักสูตร

Phase3: ให้เจ้าของหลักสูตรรับรองชื่อ/ปี/ระดับ/สถานะเปิดสอนและเปิดรับสมัคร ตรวจเอกสาร/ปีรับเข้าให้ครบ แล้วจึงสร้าง detail routes และ API contract

## งานวิจัย

Phase1 ใช้ข่าววิจัยสาธารณะจาก WP category7 เท่านั้น ไม่ตีความเป็นรายชื่อโครงการหรือ publication metrics. พอร์ทัล `https://sci-tech-research-portal.vercel.app/` มีลิงก์จาก footer เว็บคณะและตรวจ GET200; ใช้เป็นทางเข้าสืบค้น ไม่คัดข้อมูล restricted. `https://research.psru.ac.th/` เป็นสถาบันวิจัยตาม footer. ยังไม่พบ public research API ที่มีสัญญาและสิทธิ์ชัดเจน จึงไม่มี endpoint หรือ metric สมมติ

## SCI SMART

- `https://sciplatform.psru.ac.th/` GET200 และแสดงหน้าล็อกอิน พอร์ทัลนี้มีลิงก์จากเว็บไซต์คณะ
- หน้าแรกแสดง 6 module ตาม requirement; ทุก module เปิดพอร์ทัลเดียว ไม่อ้าง availability ของ module หรือสิทธิ์ผู้ใช้; state cached เป็น directory configuration, checkedAt=null เพราะยังไม่ได้ตรวจแต่ละ module หลัง auth
- Candidate `GET https://sciplatform.psru.ac.th/api/public/tqf/documents` ยืนยัน HTTP200 JSON: `{"data":[],"pagination":{"page":1,"pageSize":20,"totalItems":0,"totalPages":1}}`
- เป็นเพียง empty response ยังยืนยัน schema ของ populated record, published visibility และขอบเขตการอนุญาตไม่ได้ จึงยังไม่ดึง TQF มาแสดง ไม่ตีความว่าไม่มีเอกสารในระบบทั้งหมด
- ไม่มีการข้าม login, SSO, password replication, asset/booking/work/personal data หรือ token ใน client

## ภาพ ตรา และข้อมูลติดต่อ

- `/public/images/faculty-logo.png`: https://science.psru.ac.th/wp-content/uploads/2022/02/logo-sci-300x300.png ใช้ตราจริงที่ตรวจภาพแล้ว
- `/public/images/4411.jpg`: https://science.psru.ac.th/wp-content/uploads/2025/10/Faculty-of-Science-and-Technology-Pibulsongkram-Rajabhat-University.jpg (WP media4411) ภาพบัณฑิตหน้าอาคาร ตรวจด้วย view_image; ไม่อ้างชื่อบุคคล รุ่น หรือเหตุการณ์เฉพาะ
- ภาพข่าวรับจาก featured media จริงของ WordPress อาจมี artwork ที่เว็บเดิมสร้างด้วย AI อยู่แล้ว ไม่เปลี่ยนให้ดูเหมือนภาพเหตุการณ์
- เจ้าของเว็บเดิมเผยแพร่ภาพไม่ได้แปลว่าอนุญาตให้เว็บไซต์ใหม่ใช้ต่อโดยอัตโนมัติ ต้องให้คณะยืนยันสิทธิ์ตรา/ภาพบุคคลและการใช้งานก่อน production
- ติดต่ออ้างจาก https://science.psru.ac.th/contact/: 156 หมู่5 ต.พลายชุมพล อ.เมือง จ.พิษณุโลก65000, โทร0 5526 7054, scitech@psru.ac.th. ไม่ใช้เบอร์209-337-5705 ที่หลงเหลือใน global template

## สิ่งที่ต้องยืนยันก่อนเผยแพร่

1. เจ้าของเนื้อหายืนยันหลักสูตรปัจจุบัน สิทธิ์ภาพ/ตรา ข้อมูลติดต่อ และการอ่าน WordPress ตาม load ที่คาดการณ์
2. ยืนยันรายการประกาศที่ต้องคงไว้เพิ่มเติมกับเจ้าของงาน ขณะนี้รักษา public information/procurement/job/news/download ตามที่พบจริง ยังไม่รับรอง audit ITA ครบทุกหัวข้อ
3. ยังไม่พบ privacy policy ที่ตรวจรับรองแล้ว จึงไม่สร้างลิงก์สมมติ; Facebook ใช้ URL https://www.facebook.com/science.psru.ac.th/photos_albums ที่หน้า “ข้อมูลสาธารณะ” อ้างใน O9 Social Network (เว็บ Facebook ไม่ให้เครื่องมือตรวจอ่านเนื้อหาเป้าหมาย); accessibility เป็นหน้า local ที่อธิบายความสามารถจริง ยังไม่อ้างรับรอง WCAG
4. อนุมัติ domain แล้วจึงกำหนด SITE_URL และ SITE_INDEXABLE=true; preview default noindex ผ่านทั้ง meta/header/robots และ sitemap ว่าง
5. ยืนยัน API หลักสูตร/Research และ populated TQF schema/permissions ใน phase ถัดไป

ไม่มีการ deploy, ย้ายฐานข้อมูล หรือแก้ live settings ในงานนี้
## ปรับบริการตามคำขอ

นำ Cleanliness Report ออกจาก directory หน้าเว็บชั่วคราว เหลือ SCI SMART 5 บริการ ไม่แก้พอร์ทัลหรือระบบต้นทาง และไม่เปลี่ยน quick access ทั้ง6รายการ

## Phase2 Smart News Center

เพิ่มหน้ารวมข่าว `/news` โดยไม่มี API proxy และไม่มีฐานข้อมูลข่าวซ้ำ ตรวจ GET สาธารณะซ้ำเมื่อ13ธันวาคม2569: posts page1/page2 ได้HTTP200และIDข่าวคนละชุด, header X-WP-Total/X-WP-TotalPages มีจริง; ค้นหาภาษาไทยด้วย search=วิทยาศาสตร์ ได้200และผลลัพธ์; categories ได้200; page9999 ได้400พร้อมcode rest_post_invalid_page_number. เป็นการตรวจความสามารถ ไม่ใช่สถิติที่รับรองของคณะ

Runtime adapter `getWordpressPage` เรียก HTTPS hostเดิม `/wp-json/wp/v2/posts` โดยส่ง per_page9 (trusted callers จำกัดสูงสุด12), page, _embed=1, status=publish, orderby=date, order=desc, categories (optional single ID), search (optional). หน้าแรกใช้ wrapper เดิม per_page6; ข่าววิจัยใช้per_page3+category7

- URLผู้ใช้รับเฉพาะ q/category/page ไม่รับbaseURL/endpoint/headersจากผู้ใช้; pageจำนวนเต็ม1–10000, categoryIDจำนวนเต็ม1–1000000, q trim/normalizecontrols/max120ตัวอักษร. repeated paramsใช้ตัวแรก. ค่าที่ผิดรูปแบบกลับค่าdefault ไม่มีการส่ง arbitrary fetch
- `getWordpressCategories` เรียก `/wp-json/wp/v2/categories?per_page=100&hide_empty=true&orderby=name&order=asc` ตามจำนวนหมวดปัจจุบันที่ตรวจ มีZodตรวจ id/name/slug/count. หน้ารวมข่าวแสดงชื่อจากAPIจริง ไม่คัดลอกหมวดที่แต่งขึ้น. หากtaxonomyล้มเหลว จะแจ้งและยังใช้ค้นหาคำสำคัญได้
- Header X-WP-Total → totalItems; X-WP-TotalPages → totalPages; รับเฉพาะnonnegative safeinteger. ถ้าไม่มี/ผิดรูปแบบใช้nullและไม่แสดงจำนวนหรือpaginationสมมติ
- WP400+code rest_post_invalid_page_number → outOfRange แยกจากunavailable มีลิงก์กลับหน้าแรกของผลลัพธ์โดยคงคำค้น/หมวด. []สำเร็จ → empty; network/schema/403/HTML/timeout → unavailable พร้อมลองโหลดใหม่และลิงก์ต้นทาง
- pagination/category linksเก็บq/categoryที่เกี่ยวข้องและresetpageเมื่อเปลี่ยนหมวด/ค้นหา; disable linkprefetch ในfilter/paginationเพื่อลดremotequeriesที่ผู้ใช้ยังไม่เลือก. GETformใช้งานได้แม้ไม่มีJavaScript
- หนึ่งข่าวอาจมีหลายหมวด: cardแสดงหมวดที่กำลังเลือกถ้ามี มิฉะนั้นแสดงหมวดแรกจากต้นทาง. หมวดต่างๆมีข่าวซ้ำกันได้ตามtaxonomy ไม่รวมจำนวนcountแต่ละหมวดเข้าด้วยกัน
- อ่านรายละเอียดด้วยoriginal linkที่ผ่านHTTPShostallowlist ไม่สร้างเนื้อหาHTMLซ้ำ. title/excerpt/category/altผ่านplain-textsanitizationและentitydecodeแล้วReactrenderเป็นtext. รูปขาดใช้SVGicon ไม่สร้างข่าวหรือภาพเหตุการณ์ขึ้นเอง
- timeout/cache/revalidation/disabledswitchเดิมยังใช้ได้. successfulstateยังระบุcached เพราะNextอาจใช้แคช; checkedAtเป็นเวลาvalidate ไม่ใช่เวลาข้อมูลต้นทางเปลี่ยน. Source/freshnessแสดงในหน้านี้
- หน้า `/news` renderตามrequestเพื่อรองรับquery; fetchฝั่งserverแคชตามCONTENT_REVALIDATE_SECONDS. ไม่มีAPIkeyในclientหรือauthforwarding
- Previewnoindexคงเดิม. เมื่ออนุมัติโดเมนและเปิดindexing: canonical `/news`, sitemapเพิ่มเฉพาะ `/news`; filtered/search/pagination noindexเพื่อเลี่ยงหน้าซ้ำ ไม่มีURLบทความlocalที่แต่งขึ้น

ยังคงข้อจำกัดก่อนproductionเรื่องสิทธิ์ภาพ/ตรา,รับรองเนื้อหา,trafficpermission,privacyและdomainตามหัวข้อก่อนหน้า ไม่มีการเปลี่ยนliveWordPress,login,ฐานข้อมูลหรือdeploy

## Phase3 Curriculum Explorer — การตรวจรอบล่าสุด

ตรวจ13ธันวาคม2569 Asia/Bangkok ด้วยpublicGETเท่านั้น ไม่มีcredential. รายชื่อฐานข้อมูล `/program/` เดิมยังตรงกับsnapshot; `/courses-offered/` มีชื่อซ้ำและรายการเก่า จึงไม่ใช้ตัดสินcurrentavailability. เส้นทางใหม่ `/programs` และ `/programs/[slug]` แสดงรายการที่มีแหล่งอ้างอิง ไม่อ้างว่าทุกหลักสูตรเปิดรับในปัจจุบัน

แยกข้อมูล3ส่วน: `src/config/programs.verified.json` รายชื่อ/ระดับ/ปี/sourceเดิม; `programs.details.json` slugและคำสรุป/เลขหน้า; `program-documents.verified.json` viewer/PDF/title/status/checkedAt. `features/programs/model.ts` ตรวจด้วยZod,duplicateID/slug,URLallowlistและfileIDตรงกัน. `getPrograms`ฝั่งserverคืนcachedพร้อมsource/freshness; schemaผิดหรือPROGRAMS_ENABLED=false → unavailable/[]/checkedAtnull ไม่ใช้zeroแทนunknownและไม่เปิดproxy

### เอกสารและขอบเขตหลักฐาน

อ่านpublicGoogleDriveviewerทั้ง10ลิงก์จากprogramLinks แล้วใช้downloadURLซึ่งระบุอยู่ในviewerจริง `https://drive.usercontent.google.com/uc?id=...&export=download`. ตรวจHTTP200,mimetypeและmagicbytesPDF; อ่านด้วยPyMuPDF และrenderตรวจหน้าอ้างอิง ไม่คัดไฟล์PDFมาใส่publicหรือทำฐานข้อมูลเอกสารซ้ำ

Runtimeไม่fetchPDFหรือรับURLผู้ใช้ เอกสารเป็นลิงก์ไปต้นทาง. `viewerUrl`จำกัดHTTPSdrive.google.com/file/d/{id}/view; `pdfUrl`จำกัดHTTPSdrive.usercontent.google.com/uc?id={sameID}&export=download ไม่มีuserinfo/port/offsitehost/arbitraryquery. LegacyProgram.pdfUrlของหน้าแรกยังเป็นviewerURLเฉพาะเอกสารchecked เพื่อcompatibility; URLPDFจริงอยู่ในProgramDetails.document.pdfUrl

สถานะcheckedหมายถึงตรวจอ่านpublicPDFและจับคู่ชื่อ/ปีแล้ว ไม่ใช่รับรองฉบับอนุมัติสุดท้าย/สถานะรับสมัครหรือการรับรองทางวิชาชีพ ชื่อไฟล์หลายฉบับระบุ “ก่อนส่ง สป.อว.” จึงแสดงชื่อไฟล์จริงและข้อให้ตรวจรุ่นเอกสารกับคณะ ไม่สรุปว่าไม่อนุมัติหรืออนุมัติแล้วจากชื่อไฟล์

| ID / slug | ปีหลักสูตร | PDFหน้าเกี่ยวกับ / อาชีพ | สถานะ |
|---|---:|---|---|
| u1 / chemistry | 2569 | 15 / 11 | checked |
| u2 / physics-medical-equipment | 2570 | 8 / 4 | checked |
| u3 / biology | 2568 | 16 / 11 | checked |
| u4 / microbiology | 2569 | 16 / 11 | checked |
| u5 / mathematics | 2569 | 15 / 10 | checked |
| u7 / computer-science | 2569 | 17 / 11 | checked; แสดงตัวอย่างอาชีพเฉพาะหน้าที่อ่าน ไม่อ้างว่าครบทุกอาชีพ |
| u8 / information-technology | 2569 | 15 / 11 | checked |
| u9 / environmental-science | 2569 | 17 / 11 | checked |
| u10 / home-economics | 2569 | 15 / 11 | checked |
| u12 / public-health | 2569 | ไม่ใช้สรุป | review-required |
| g1 / home-economics-master | 2567 | ไม่พบdocumentlinkในชุดข้อมูล | unknown |
| g2 / home-economics-phd | 2567 | ไม่พบdocumentlinkในชุดข้อมูล | unknown |

เลขหน้าเป็นลำดับหน้าPDFนับจากหน้าแรก ไม่ใช่เลขพิมพ์ท้ายหน้า. คำสรุปเขียนใหม่จากปรัชญา/วัตถุประสงค์และรายการอาชีพ ไม่เพิ่มคำรับรองรายได้/การจ้างงานหรือสิทธิ์วิชาชีพ. ข้อมูลที่ไม่มีใช้null ไม่ใช้genericcareerที่เดาเอง

ข้อขัดแย้งu12: viewerURLเดิม https://drive.google.com/file/d/1WQtycaO0Uvl7KEtVKXVFbtBIwV79G9gv/view?usp=drive_link มีPDF422หน้า หน้า1ระบุคหกรรมศาสตร์ แต่หน้า3สารบัญและเนื้อหาเป็นสาธารณสุขศาสตร์. จึงเก็บviewerเป็นแหล่งอ้างอิงพร้อมnoteชัดเจน,ไม่มีPDFdownloadlinkที่รับรองแล้ว,ไม่มีoverview/careersจากไฟล์นี้จนกว่าเจ้าของแก้/ยืนยัน

### สถานะการรับสมัคร

reg.psru.ac.th ตอบmeta refreshไป `/reg2027`; หน้าปลายทางเชื่อมpublicportal https://smart-esd.psru.ac.th/Admission/Load_Admission1_home.php. ตรวจrenderแบบไม่loginแล้ว และติดตามลิงก์ “สมัครเรียน” ที่หน้าเปิดเผยจริงไป `load_Admission1_recruit.php`: ระบบแจ้งต้องเข้าสู่ระบบ/ไม่มีsession. ไม่login ไม่ส่งใบสมัคร ไม่อ่านcandidate/history/personaldata และไม่ข้ามauth. จึงยังยืนยันรอบรับสมัครรายหลักสูตรไม่ได้; admissionStatus=unknownทั้งหมด และCTAพาไปตรวจประกาศผ่านreg.psru.ac.th เดิม

ปี2567/2568/2569/2570ในUIคือปีหลักสูตร ไม่ใช่ปีรับสมัครหรือการรับรองactivecurrentstatus. รายชื่อจำนวน12เป็นจำนวนรายการอ้างอิงในsnapshot ไม่ใช่จำนวนเปิดรับสมัครอย่างเป็นทางการ

### Routes และการอัปเดต

`/programs?q=...&level=...` GETserversearchรองรับชื่อ/ปี,Thaiquerymax120,all/bachelor/master/doctoral; filteravailablelevelsจากข้อมูลจริง,unknownlevelกลับall. URLเปิดซ้ำ/reloadได้. Detail12slugstableและunknownslug404,source/missing/review-required/unavailableแยกกัน. หน้าแรกยังค้นlocalpreviewได้ แต่card/CTA/nav/footerไปlocaldetail/catalogue

เพิ่มcanonicalและsitemapเฉพาะเมื่อSITE_URL/SITE_INDEXABLEได้รับอนุมัติ; queriesnoindex; previewnoindexเดิม. รายละเอียดใช้SSGจากvalidatedsnapshotและต้องrebuildหลังอัปเดตข้อมูล; ไม่มีcurriculumAPIที่ยืนยันจึงไม่อ้างlive. การปิดPROGRAMS_ENABLEDในproductionต้องrebuild/restartเพื่อไม่ให้staticpageเดิมค้าง

ก่อนproduction: เจ้าของหลักสูตรรับรองcurrentteaching/admissionstatus,PDFฉบับใช้งานจริง,แก้u12,ส่งเอกสารg1/g2 และอนุมัติการเผยแพร่คำสรุปตามsource. ขอบเขตเหล่านี้ยังเป็นข้อค้าง ไม่อ้างว่าทดสอบโค้ดผ่านแล้วเท่ากับรับรองข้อมูลครบ

## Phase4 Research & Innovation — public metadata

ตรวจ13ธันวาคม2569: https://sci-tech-research-portal.vercel.app/ มีลิงก์จากfooterเว็บไซต์คณะ, GET200แบบไม่auth. `/research` มีGETform action=/research, q/year/index และpaginationpageที่ใช้ได้จริง. ตรวจpage2ได้IDต่างจากpage1, year=2026&index=TCI1ได้รายการตามfilter, queryที่ไม่มีผลลัพธ์มีemptyheadingที่ชัดเจน. ตรวจpublicdetail1รายการเพื่อยืนยันมีรายละเอียดจริง แต่ไม่นำรายละเอียด/ไฟล์/ข้อมูลนักศึกษามาคัดลอก

ไม่พบJSONresearchAPIที่มีเอกสารหรือสัญญา permission ชัดเจน จึงไม่ตั้งendpointสมมติ ไม่เรียกadmin/loginหรือapi/teachers. การอ่านpubliclistmetadataได้รับการตรวจว่าไม่ต้องauth แต่ไม่เท่ากับได้รับlicense/operationalapprovalสำหรับproductionreuse เจ้าของระบบยังต้องยืนยันloadและpublicAPIcontractในระยะยาว

### Contract ที่ใช้อยู่

`getResearchPage` server-only GET `{auditedOrigin}/research` โดยoriginจำกัดsci-tech-research-portal.vercel.appเท่านั้นจากRESEARCH_PORTAL_URL ไม่รับbaseURL/path/headerจากผู้ใช้. redirect=error; timeoutRESEARCH_TIMEOUT_MS default10000 max15000; Nextfetch revalidateCONTENT_REVALIDATE_SECONDS default900 max86400, tagpublic-research. อ่านbodyแบบstreamและcancelเมื่อเกิน2,000,000bytes ไม่รอโหลดbodyขนาดใหญ่จนจบ

querynormalize: qtrim/controls/max120, yearค.ศ.1900–2099, indexเฉพาะcodesที่ตรวจจากformต้นทาง, page1–9999; duplicateparamsใช้ตัวแรก. filtersที่UIแสดงดึงlabel/valueจริงจากselectในsource. userระบุปีที่ไม่อยู่ในsourceoptionsจะแสดงว่าเป็นปีที่ระบุในURL ไม่อ้างว่าเป็นตัวเลือกที่พอร์ทัลรับรอง

ใช้htmlparser2/domhandlerที่ติดตั้งในdependencygraphเดิมและประกาศdirectdependency ไม่มีCSSselectorจากผู้ใช้ ไม่มีeval/function/script execution. ประกอบเฉพาะReactSSRstreamrelocations `$RS/$RC` ที่ตรงรูปแบบIDsจำกัดและsourceelementdiv/svg→template ด้วยDOMmovesไม่เกิน500ครั้ง. จากนั้นตัดscripts/styles/noscript/hidden/aria-hidden/display:noneทั้งหมด ไม่อ่านserializedReactpayloadเพื่อดึงข้อมูลที่ไม่แสดงบนหน้า

ตรวจpublicGETform,headingและselectyear/indexก่อนอ่านcards. Cardต้องเป็นanchorรายละเอียด `/research/{publicID}` มีh3ที่ไม่ซ่อน; title→plainText,year→number|null,indexLabel→labelที่พบในsourcefiltersหรือnull,journal/แหล่งเผยแพร่→pของcardหรือnull,url→HTTPSsourcehost/pathที่ตรวจแล้ว. normalizeเป็นResearchItemที่แยกจากNewsItem. ห้ามuserinfo/port/query/hash/offsiteในdetailURL. ไม่มีabstract,student/author/contact/privatefieldsในnormalizedentityหรือfrontend

ปีแสดงค.ศ.ตามต้นทาง. labelQ/TCI/ประเภทเป็นmetadataที่พอร์ทัลรายงาน ไม่ใช่การตรวจรับรองอันดับฐานข้อมูลปัจจุบัน. จำนวนผลงานรวม/เงินทุน/โครงการไม่คัดลอกหรือคำนวณใหม่. Paginationแสดงเฉพาะpage-linksจริงในresponse ไม่เดาจำนวนหน้าหรือinstitutionalmetricsจากจำนวนcard

HTMLเปลี่ยน/ฟิลเตอร์หาย/cardstreamไม่ครบ/loginpage/HTTPerror/timeout/oversize → unavailableพร้อมลิงก์ต้นทาง ไม่มีการแปลงข่าวเป็นผลงานหรือใช้sampledata. Verifiedemptyheading → empty; emptyในpage>1 → หน้าที่เลือกไม่มีรายการและกลับpage1ได้. `RESEARCH_ENABLED=false` ปิดเฉพาะadapterนี้ เพื่อทดสอบหรือmaintenance. successfulstate=cached,checkedAtเป็นเวลาparse/validateไม่ใช่เวลาบันทึกงานวิจัยในต้นทาง

### UI และ privacy boundary

`/research` dynamic server-rendered มีGETsearch,year/indexfilters,pagination,originaldetaillinks,source/freshnessและempty/unavailable/loading. ไม่สร้างlocalarticleจากเอกสารภายใน. รายละเอียดเปิดpublicportalเดิม; ไม่proxydownloadPDF/SSO/privateworkflow. homepage/nav/footer/quicklinkไปlocalresearchpage

ข่าววิจัยใช้`getResearchNews`อ่านWPcategory7แยกอิสระ แสดงหัวข้อข่าววิจัยจากคณะชัดเจน; publicportalล่มข่าวยังอยู่ได้ และWordPressล่มไม่ถูกตีความว่าผลงานทั้งหมดเป็นศูนย์. ข้อมูลที่ไม่ทราบใช้nullและไม่สร้างdummycount

previewnoindexเดิม; canonical/sitemapเพิ่ม/researchเฉพาะdomainapproved; filteredquery/paginationnoindex. รูปแบบHTMLเป็นdependencyต่อsourceUIจึงต้องติดตามcontract หากเจ้าของมีpublicAPIให้เปลี่ยนadapterโดยคงentity/UI/testsและpermissionboundary

ก่อนproduction: ownerยืนยันreusepermission/expectedload,publicrecordscopeและstableAPI/HTMLcontract; ยังไม่ดึงfunding/projectmetricsหรือrestrictedrecords. ข้อค้างหลักสูตร/สิทธิ์ภาพ/โดเมนจากเฟสก่อนยังคงเดิม ไม่มีdeployหรือแก้ระบบต้นทาง

## Phase5 — SCI SMART / public TQF (ตรวจ 13 ธันวาคม 2569)

พอร์ทัล https://sciplatform.psru.ac.th/ ตอบ307ไป `/login?next=%2F`; ไม่ตาม redirect ไม่เข้าสู่ระบบ ไม่อ่าน workflow ภายใน รายชื่อ5บริการสืบต่อจาก requirement ของโปรเจกต์ เป็นลิงก์ไป portal เดียว ไม่ใช่การยืนยันว่าสถานะหรือ deep link ของ module ใดใช้งานได้ ไม่มี cleanliness report ตามคำขอผู้ใช้

### Endpoint และขอบเขตที่ยืนยันได้

GET `https://sciplatform.psru.ac.th/api/public/tqf/documents` ตอบ200 `application/json` ไม่ใช้ cookies/Authorization, ACAO `*`. ตรวจซ้ำได้ response:

```json
{"data":[],"pagination":{"page":1,"pageSize":20,"totalItems":0,"totalPages":1}}
```

Schema ที่ตรวจแล้วจำกัดเพียง response ว่างนี้: `data` เป็น empty array, pagination มีค่าตรงตามตัวอย่าง ใช้ Zod strict และ `never` สำหรับ document entity จนกว่าจะมีตัวอย่างจริงที่เจ้าของยืนยัน ไม่มีการสมมติ id/title/published/fileURL จากข้อมูลที่ไม่มี ถ้า response เพิ่ม field/มีรายการ/เปลี่ยน pagination จะเป็น unavailable แทนการแสดงข้อมูลที่ยังรับรองไม่ได้ ไม่เผยแพร่ draft แม้มี field ที่อ้างว่า published และไม่ส่ง payload/error ดิบเข้า HTML/log

ไม่มี mapping เอกสาร non-empty ในรุ่นนี้: ต้องให้เจ้าของระบบยืนยัน published-only behavior, รูปแบบเอกสาร, field ที่เผยแพร่ได้, URL download allowlist, pagination/filter semantics และสิทธิ์ reuse/load ก่อนเพิ่ม normalized entity/validator/UI. การตอบ200ไม่ใช่สัญญา permission อย่างเป็นทางการ ไม่มีการเรียก undocumented private endpoint/metrics หรืออ่าน auth tokens

### Adapter และ configuration

- `getPublicTqfDocuments()` server-only: fixed path บน host `sciplatform.psru.ac.th`, HTTPS, restricted config เดิมไม่รับ credentials/port/offsite URL, GET เท่านั้น, `credentials:omit`, `redirect:error`, Accept JSON ไม่มี user-configured proxy
- `SMART_TQF_ENABLED=false` คืน unavailable โดยไม่ fetch; directory5บริการไม่ขึ้นกับเอกสาร
- `SMART_TIMEOUT_MS` default8000 max15000; `CONTENT_REVALIDATE_SECONDS` default900 max86400; Next fetch cache tag `smart-public-tqf`; หน้า `/services` ISR900วินาที ต้อง rebuild/restart เมื่อเปลี่ยน server env
- JSON response จำกัด256KBทั้ง Content-Length และ stream bytes, timeout ครอบคลุมการอ่าน body, reject HTTP errors/redirect/non-JSON/invalidschema/oversize
- normalized result `ContentResult<never>`: success state cached/itemsว่าง; unavailable/itemsว่าง/checkedAt null. ไม่แสดงzero metricหรืออ้างจำนวนเอกสารทั้งหมด
- checkedAt หมายถึงเวลาที่ adapter ตรวจรูปแบบ response ซึ่งอาจมาจาก cache ไม่ใช่เวลาเผยแพร่หรืออัปเดตเอกสาร; UI ระบุความต่างนี้ชัดเจน
- ไม่ทำ health polling/module status. การมี portal CTA ไม่ใช่การรับรอง uptime หรือ authentication success. ไม่แก้ live settings/ฐานข้อมูล/SSO

### ขั้นตอนทดสอบและเปิดรายการจริงภายหลัง

unit/adapter ทดสอบ valid empty, unknown/published-claim/private schema,403/302/HTML/badJSON/timeout/size limit และdisable without fetch. Browser ตรวจemptyจากต้นทางจริง; unavailableผ่านflag: terminal1 `$env:SMART_TQF_ENABLED='false'` แล้ว `npm run dev -- --port 3004 --hostname 127.0.0.1`; terminal2 `node tests/browser-smart-unavailable.mjs`. ไม่ส่งfixturesเข้าต้นทาง

ก่อนเปิด non-empty ให้รับ contract/permission, เพิ่ม validatorเฉพาะpublished metadataที่อนุญาตและsafeURL, ทดสอบmixeddraft/public/unsafeURL/empty/outage/pagination, ตรวจstagingกับเจ้าของ จากนั้นจึงขออนุญาตProduction ไม่มีการdeployอัตโนมัติ

## ระยะเสริม — shared response/SEO/release configuration

ทุกremoteadapterใช้ `src/lib/integrations/response.ts` ร่วมกัน: WPและresearchจำกัด2,000,000bytes, publicTQF256,000bytes. ตรวจContent-Lengthก่อนอ่านและนับbytesในstreamจริงแม้headerหาย/ระบุน้อยกว่าจริง, cancelreaderเมื่อเกินขนาด/อ่านผิด, release lockเสมอ, UTF8แบบfatalรักษาchunkboundaryภาษาไทยและrejectbyteผิดรูปแบบ. JSONตรวจexactMIME application/json(+charset), researchตรวจtext/html(+charset); HTMLยังผ่านpublicparserโดยไม่execute. ขอบเขตนี้จำกัดการอ่าน/parseในadapter ไม่ใช่การรับรองmemoryของcacheภายในNextหรือระบบโฮสติ้งทั้งหมด

WordPresspostsarraymax12, categoriesmax100ตามrequestcap ไม่รับresponseขยายเกินcontract ทั้งWordPress/researchGETcredentialsomit/redirecterror เช่นเดียวกับSMART. Errorยังคืนunavailable/emptyitems/checkedAtnullตามเดิม ไม่มีrawpayload/secretlog

publicationconfigมีvalidatorเดียวใน `src/config/publication.ts` สำหรับmetadata/page/robots/sitemap/headers invalidSITE_URLคงnoindexไม่throw; ไม่รับlocal/reservedexample/private/IPorigin. ดูRELEASE.mdสำหรับenvsemanticsและcheck:releaseที่อ่านshellenvเท่านั้น ไม่อ้างผลconfigurationcheckแทนinstitutionalapproval

## ทิศทางหลังเลิกใช้ WordPress — 14 ธันวาคม 2569

ผู้ใช้ระบุว่าจะเลิกใช้ WordPress ในอนาคต รอบนี้ปรับหน้าตาเท่านั้น เว็บไซต์ที่ render เป็น Next.js อยู่แล้ว ข่าวยังอ่าน public WordPress adapter เดิมเพื่อไม่ให้เนื้อหาหาย ไม่มี migration/ฐานข้อมูล/CMS/admin/login ใหม่ และไม่มีการเปลี่ยน live WordPress

ข้อความแหล่งข่าวบน UI ใช้ “เว็บไซต์คณะ” แทนชื่อ CMS; นี่ไม่ใช่การสลับแหล่งข้อมูล การเปลี่ยนระบบครั้งต่อไปต้องกำหนดเจ้าของเนื้อหา, workflow ร่าง/ตรวจ/เผยแพร่, สิทธิ์ผู้ใช้, media, หมวด/slug, public read API และ hosting ให้ชัดก่อนลงมือ ไม่สมมติ endpoint หรือเลือกระบบแทนผู้ใช้ในงาน restyle นี้

ขอบเขต migration ที่ต้องทำ: ย้ายข่าว/ภาพ/alt/วันที่/หมวดและเอกสารพร้อมตรวจความครบ, ทำ mapping URL เก่าและredirect, ใช้ normalized `NewsItem`/`NewsPage`/`ContentResult` เดิมเป็นสัญญา, เปลี่ยน call sites ของ homepage/news/research/category ให้ผ่าน adapter ของแหล่งใหม่, ปรับ image allowlist/CSP แบบจำกัดhost, ตรวจ original article links และsource attribution, ทดสอบ search/pagination/filter/timeout/empty/error แล้วจึงตัด WordPress dependency. ยังไม่มี API ใหม่ที่ยืนยันหรือการอนุมัติย้ายข้อมูล

สิทธิ์ใช้ภาพและความสดใหม่ของข้อมูลที่ค้างจากการตรวจเดิมยังต้องได้รับการยืนยันก่อน production; restyle ไม่ใช่หลักฐานการอนุญาตใหม่

## บุคลากร — นำข้อมูลออกจากเว็บไซต์เดิม 14 ธันวาคม 2569

พบเมนูรายชื่อบุคลากรหายจาก navigation ใหม่ (utilityเดิมชี้/services ซึ่งเป็นบริการบุคลากรคนละหน้าที่) จึงเพิ่ม `/personnel` ในเมนูหลัก desktop/mobile, utility และfooter โดยคงทางลัดบริการบุคลากรไป/services

ดึงเฉพาะHTMLสาธารณะด้วยGETไม่มีloginจาก4หน้าที่ตรวจผ่านเมนูเว็บไซต์คณะ:
- https://science.psru.ac.th/executive/ — 9รายการ (ผู้บริหาร5และผู้ช่วยคณบดี4)
- https://science.psru.ac.th/chairman_major/ — 17รายการ แยกปริญญาตรี/โท/เอกตามheadingต้นทาง
- https://science.psru.ac.th/staff_academic/ — 97รายการ
- https://science.psru.ac.th/staff_support/ — 24รายการ แยกสำนักงานคณบดี/ศูนย์วิทยาศาสตร์/ห้องปฏิบัติการ

รวม147รายการตามหมวด ไม่ใช่147บุคคลไม่ซ้ำ และไม่ใช่การยืนยันสถานะการปฏิบัติงานปัจจุบัน คงชื่อ/ยศ/ตำแหน่ง/สาขา/ระดับ/อีเมลตามต้นทาง ไม่ผสานคนที่มีชื่อคล้ายกันโดยเดาเอง อีเมลที่ว่าง/ใช้ไม่ได้เป็นnull รูปจริง144URLที่ต่างกันดาวน์โหลดและย่อWebP360x480แบบไม่crop (fitinside) รวมประมาณ1.49MB; รอบนำเข้านี้ไม่มีรูปดาวน์โหลดล้มเหลว ภาพและรายชื่อเป็นsnapshotของข้อมูลสาธารณะที่ผู้ใช้สั่งให้นำออก ไม่ใช่การให้สิทธิ์ใช้งานภาพใหม่เพิ่มเติมนอกบริบทdirectoryนี้

ไฟล์ `src/config/personnel.verified.json` เก็บcheckedAt,groups,รายการ,idต้นทาง,section,name,details,email,source,sourceImage,image และimageFailures. เก็บรูปในpublic/images/personnel/ มีhashจากURLในชื่อไฟล์เพื่อไม่ใช้ข้อความต้นทางเป็นfilesystempath. Runtimeใช้localvalidatedsnapshotผ่าน `lib/integrations/personnel.ts` คืนcached/unavailableไม่มีnetworkfetchหรือAPIdependencyของWordPress จึงแสดงรายชื่อและรูปต่อได้เมื่อเว็บเดิมปิด อ้างอิงต้นทางยังเป็นลิงก์ตรวจสอบ

Importer: `node --conditions=react-server --import tsx scripts/import-personnel.ts` ใช้htmlparser2/sanitizerและsharpที่ติดตั้งอยู่แล้ว พร้อมDOMselectorที่ตรวจจริง `data-elementor-type=wp-page` / `jet-listing-grid__item` / `jet-listing-dynamic-field__content`,data-post-id,headingบริบท และimgsrc. ไม่executeJavaScript,ไม่อ่านprivatepayload,ไม่เรียกendpointที่เดาเอง HTMLlimit4MB timeout15s; รูปจำกัด12MB/40MP timeout20s concurrency4 restrictedofficialURL ไม่มีcredentials/redirect. โครงสร้างหาย/ข้อมูลว่าง/IDซ้ำทำให้importหยุดแทนการล้างdirectory ไม่รันอัตโนมัติ

ก่อนอัปเดตsnapshotครั้งถัดไปให้เทียบรายชื่อ/หมวด/รูป/อีเมลกับหน้าofficialและเจ้าของข้อมูล ตรวจimageFailuresและnullที่ไม่ทราบ แล้วรันtests/build เปลี่ยนsourcecontractเฉพาะเมื่อยืนยันข้อมูลจริง มีการเก็บsourceURLและcheckedAtให้ย้ายเข้าระบบเนื้อหาใหม่ได้ ไม่สร้างบัญชีหรือฐานข้อมูลบุคลากรใหม่

## Facebook timeline — 14 ธันวาคม 2569

ผู้ใช้ขอให้นำโพสต์Facebookมาแสดงเพิ่ม ตรวจเพจจากO9 Social Networkของเว็บไซต์คณะที่อ้าง https://www.facebook.com/science.psru.ac.th/photos_albums และตรวจcanonicalเพจ https://www.facebook.com/science.psru.ac.th/ ผ่านofficialPagePluginในbrowser พบชื่อคณะและโพสต์สาธารณะจริง ไม่ใช้บัญชี ไม่ล็อกอิน ไม่อ่านprivatecontent

เลือกofficialPagePlugin `https://www.facebook.com/plugins/page.php` พร้อมhrefcanonical,tabs=timeline,width180–500,height620,small_header=true,hide_cover=true,show_facepile=false,adapt_container_width=true. ตรวจเอกสาร https://developers.facebook.com/documentation/plugins/page-plugin และทดลองGET/browserได้200และแสดงโพสต์ในiframeจริง ไม่มีAppID/token/SDKscriptที่parent. ผลค้นหาpluginในChatGPTไม่พบFacebookconnectorที่ติดตั้งและใช้ดึงโพสต์เพจได้โดยตรง จึงไม่ติดตั้งanalyticsconnectorที่ไม่จำเป็น

เพิ่มsection#facebookในหน้าแรกหลังบริการดิจิทัลก่อนadmissionbanner. URLverifiedอยู่config/site.ts; embedURLbuilderแยกในfeatures/facebook/embed.ts; clientFacebookTimelineใช้ResizeObserver+requestAnimationFrameวัดcontainerและremountiframeเมื่อwidthเปลี่ยนตามข้อจำกัดของMetaที่ไม่resizepluginเดิมอัตโนมัติ. iframelazyload,reserved620px+container,minmaxcolumns,referrerpolicy no-referrer,มีtitle,role=status,timeout15sแบบข้อความconditional,ปุ่มreloadและลิงก์เปิดเพจตลอดเวลา. noJSยังมีลิงก์อ่านเพจจากserverHTML/noscript ไม่แสดงข่าวจำลองระหว่างรอ

FACEBOOK_EMBED_ENABLED=falseปิดiframeเหลือลิงก์เพจ สามารถตั้งserverenvและrebuild/redeployตามworkflowปกติ ไม่มีsecretหรือcredentialsใหม่. CSPเพิ่มเฉพาะ `frame-src 'self' https://www.facebook.com/plugins/page.php` ไม่เพิ่มFacebookSDKลงscript-src ไม่เปิดconnect-srcหรือimg-srcของparentกว้างขึ้น. เนื้อหาiframeเป็นthirdpartyของMetaและการแสดงผลขึ้นกับเครือข่าย/การบล็อก/ข้อจำกัดเพจ ผู้เยี่ยมชมเชื่อมต่อFacebookเมื่อlazyiframeโหลด

นี่คือการแสดงtimelineโดยFacebook ไม่ใช่การนำข้อความ/รูปเข้าNewsItemหรือฐานข้อมูลของเว็บไซต์. ไม่มีnativeFacebookpostcards,search/paginationข้ามFacebook,จำนวนโพสต์หรือfreshnesstimestampที่อ้างว่าเราตรวจล่าสุดอัตโนมัติ เนื้อหา/วันที่/จำนวนในiframeแสดงจากMetaเอง ห้ามใช้iframeonLoadเป็นหลักฐานว่าข่าวโหลดสำเร็จเพราะparentตรวจเนื้อหาcross-originไม่ได้ จึงไม่แสดงข้อความรับรองว่าโหลดโพสต์ครบแล้วและมีfallbacklinkเสมอ

หากต้องการnativecards: Meta Graph API `/v27.0/{page-id}/published_posts` เป็นcontractจาก https://developers.facebook.com/docs/graph-api/reference/page/published_posts/ ที่ตรวจเอกสารแล้ว แต่ยังไม่มีPageID/access token/permissionที่ยืนยัน. ต้องใช้PageAccessTokenและสิทธิ์อ่านที่เหมาะกับเพจ/แอป (เช่นpages_read_engagementและอาจต้องPagePublicContentAccessตามกรณี) เก็บเฉพาะserverenv ไม่ส่งsecretผ่านแชต/client/URLlog ต้องยืนยันownerpermission/fields/cache/expirationก่อนเพิ่มserveradapter ไม่สร้างendpointหรือโพสต์ปลอมในงานนี้

ในการตรวจliveพบMetaiframeมีdiagnosticของPermissionsPolicyunloadและlogging404บางครั้ง แม้โพสต์แสดงได้ ไม่เปิดunloadหรือผ่อนsecurityheaderเพื่อซ่อนwarning. Regressiontestsใช้networkfixtureที่ระบุเป็นfixtureชัดเจนและไม่อ้างว่าเป็นโพสต์จริง แยกliveverificationต่างหาก

## Facebook native cards / student photo / album — สถานะปัจจุบัน 14 ธันวาคม 2569

ส่วนนี้แทนรูปแบบtimelineiframeที่บันทึกไว้ก่อนหน้า ผู้ใช้ขอกริดแบบภาพอ้างอิงและยืนยันใช้เฉพาะFacebook จึงไม่ใช้ข่าวWordPressแทนใน#facebook

### การ์ดโพสต์

อ่านpublicDOMที่PagePluginแสดงจริงได้5preview บันทึกเป็น `src/config/facebook-posts.verified.json` พร้อมรูปlocalpublic/images/facebook/. `scripts/import-facebook-posts.mjs` เปิดpublicpluginด้วยcleananonymousPlaywright ไม่ล็อกอิน ไม่อ่านprivateReactpayload ไม่ดึงcomments/profiles. อ่านเฉพาะpublicpreviewanchorsของชื่อเพจคณะที่ตรวจแล้วและcaptionpreviewของแต่ละโพสต์ ดาวน์โหลดเฉพาะimageURLที่แสดงในโพสต์บนscontent-*.xx.fbcdn.net. จำกัด8MB/30MP/15sต่อภาพและresize720pxแบบไม่crop; captionpreviewตัดตามgrapheme200ตัว ลบemoji/เส้นคั่นประดับเพื่อให้อ่านง่าย ไม่สร้างheadlineหรือสรุปข้อเท็จจริงใหม่

Publicpreviewครั้งนี้ไม่ให้permalinkของแต่ละโพสต์หรือวันที่เผยแพร่แบบabsolute จึงเก็บpublishedAt/permalink=null,ไม่แปลงrelative1d/4dเป็นวันที่ และไม่แสดงปฏิทิน/จำนวนรูป/หมวดรางวัลที่เดาเอง. ปุ่มแต่ละการ์ดระบุ “เปิดเพจFacebook” ไปcanonicalเพจจริง ไม่อ้างว่าเป็นdeeplinkของโพสต์. ระบุวันที่บันทึกและว่าเป็นสำเนาที่อาจมีการอัปเดตภายหลัง. Localidเป็นhashcaption ไม่แอบอ้างFacebookPostID

Runtime typedadapter `lib/integrations/facebook.ts` validatesnapshotและคืนcached/unavailable ไม่มีFacebookrequestในbrowser/runtimeและไม่พึ่งWordPress. Importerเป็นmanualmaintenance ไม่รันตอนbuild/serve และไม่ใช่GraphAPIหรือautomaticfullfeed. ให้เจ้าของเพจตรวจpreview/source/ภาพก่อนเผยแพร่ เมื่อpublicDOMเปลี่ยน/ไม่มีข้อมูล/ภาพโหลดไม่ได้จะไม่แทนsnapshotเดิม. `FACEBOOK_POSTS_ENABLED=false` ปิดการ์ด; รองรับlegacyFACEBOOK_EMBED_ENABLED=falseด้วย. ถอนiframecomponent/URLbuilderและเอาFacebookframeallowanceออกจากCSPแล้ว

### รูปนักศึกษา

ผู้ใช้ระบุไฟล์ `G:/sci-psru-v2/public/images/faculties-showcase.webp` ขนาด1448x1086มีalpha ตรวจview_imageแล้วเป็นรูปนักศึกษาสวมแว่นที่แนบจริง ใช้ต้นฉบับตรง ๆ ในStudentAdmissionท้ายกริด ไม่สร้าง/ปรับหน้า หรือใช้ภาพมหาวิทยาลัยคนอื่นแทน

### อัลบั้มที่ผู้ใช้ระบุ

Source https://www.facebook.com/media/set/?set=a.1362321582594163&type=3. Publicbrowserแสดงเจ้าของเพจคณะ ชื่ออัลบั้ม “ขอแสดงยินดีกับอาจารย์ บุคลากรและนักศึกษาที่ได้รับรางวัล 2569” และphotoanchorsชุดแรก8รูป. นำเข้าเฉพาะ8ภาพที่เปิดสาธารณะได้ ไม่ใช่exportครบทั้งหมด ไม่คัดcomments,ผู้ติดตาม,บัญชีผู้เข้าชมหรือรายชื่อผู้มีส่วนร่วม

`scripts/import-facebook-album.mjs` ตรวจชื่ออัลบั้ม/albumIDจากpublicgrid,อ่านphotoURLจริงที่มีfbidและsetตรงอัลบั้ม แล้วเปิดหน้าภาพจริงเพื่ออ่านimgsrcขนาดเต็มที่แสดงในDOM. ไม่ปิด/ข้ามloginwallหรือแก้CDNsignature. ดาวน์โหลดimagepublicบนhostที่ตรวจแล้ว limit10MB/40MP/15s, ย่อ1080x1400fitinsideไม่crop เก็บWebPในpublic/images/album/ และmetadata `src/config/facebook-album.verified.json`. สร้างsnapshotหลังตรวจภาพครบชุดที่นำเข้าเท่านั้น หากsourceอ่านไม่ได้จะคงไฟล์ข้อมูลก่อนหน้า

Adapter `lib/integrations/facebook-album.ts` validatesid/path/source/URLqueryที่ต้องมีset=a.1362321582594163และfbidตรงimageid,ไม่รับcredentials/port/hostอื่น. ค่าสถานะcached/unavailableแยกชัดเจน; `FACEBOOK_ALBUM_ENABLED=false`ปิดรายการรูป. Carouselใช้เฉพาะlocalassetsและลิงก์กลับภาพต้นฉบับ Facebookไม่ต้องโหลดSDK/cookiesในหน้าเรา

รีเฟรชด้วย `node scripts/import-facebook-posts.mjs` / `node scripts/import-facebook-album.mjs` แล้วตรวจsourceและรันverify/rebuild. การอ่านอัตโนมัติเต็มfeed/albumพร้อมpublicationmetadataยังต้องเชื่อมGraphAPIด้วยownerpermission/tokenฝั่งserverที่ยืนยัน ไม่มีcredentialsให้ในงานนี้และไม่อ้างว่าmanualsnapshotsคือAPIสด

### เมนูเกี่ยวกับคณะ (14 ธันวาคม 2569)
เพิ่ม dropdown ครบ 6 รายการใน header คอมพิวเตอร์และเมนูมือถือ: ประวัติความเป็นมา, วิสัยทัศน์/พันธกิจ/ปรัชญา, โครงสร้างองค์กร, ตราสัญลักษณ์, คณะกรรมการ และข้อมูลสาธารณะ โดยตรวจสอบปลายทางจากเว็บไซต์คณะแล้ว ใช้ native details/summary รองรับคีย์บอร์ด ArrowDown, Escape, ปิดเมื่อคลิกด้านนอก และรักษา focus ใน dialog มือถือ

ปลายทางยังเป็นหน้าทางการเดิมที่ https://science.psru.ac.th/history/ , /vision/ , /structure/ , /symbol/ , /board/ และ /ข้อมูลสาธารณะ/ ตามลำดับ การเพิ่มเมนูนี้ยังไม่ใช่การย้ายเนื้อหาหน้าเหล่านี้ออกจาก WordPress รายการอยู่ใน src/config/site.ts และ UI อยู่ใน src/components/layout/about-menu.tsx

## Native faculty menu migration — 14 ธันวาคม 2569
คำขอล่าสุดของผู้ใช้ให้เมนูที่ออกไป science.psru.ac.th อยู่ในเว็บใหม่ แทนข้อจำกัดในบันทึก About ก่อนหน้านี้แล้ว ตรวจ API สาธารณะจริง GET https://science.psru.ac.th/wp-json/wp/v2/pages?per_page=100 ได้ 200 มีหน้าเผยแพร่ 20 รายการ และ GET /wp-json/wp/v2/gallery?per_page=100 ได้ 200 มี 3 รายการ (gallery API ไม่เปิด content; อ่านเฉพาะ gallery.default ที่แสดงบนหน้าสาธารณะของแต่ละรายการ) ไม่ใช้ private data, auth หรือแก้ WordPress

Mapping หน้า: history→/about/history, vision→/about/vision, structure→/about/structure, symbol→/about/symbol, board→/about/board, ข้อมูลสาธารณะ→/public-information, download→/downloads, contact→/contact, booklet→/publications, sci-tech-psru→/learning-media และ 3 gallery detail→/gallery/{id}; เพิ่ม /gallery เป็นหน้ารวมในเว็บใหม่ เมนูข่าวและประเภทข่าวใช้ /news?category=... เดิม รวมสื่อเผยแพร่ category=15 ที่ยืนยันชื่อ/ID จาก API แล้ว

Snapshot src/config/faculty-pages.verified.json มี 13 หน้า, รายการดาวน์โหลด 45 รายการ/45 ไฟล์ local, 23 รูป local (รูปประกอบหน้าและภาพกิจกรรม 14 ภาพใน 3 อัลบั้ม) รวม asset 68 ไฟล์ การนำเข้าครั้งนี้ failures=[] เก็บที่ public/files/faculty และ public/images/faculty ชื่อ hash ไม่อ้างว่าเนื้อหาประวัติ/ข้อมูลสาธารณะเก่ายังเป็นสถานะปัจจุบัน แสดงวันที่นำเข้าและรักษาข้อความต้นฉบับ รวมรายการที่ต้นทางระบุอยู่ระหว่างดำเนินการ

นำเข้าซ้ำ: node --conditions=react-server --import tsx scripts/import-faculty-pages.ts
อ่านเฉพาะ host science.psru.ac.th, GET สาธารณะ, credentials omit, redirect error, timeout 20s, bounded JSON/HTML 6MB, asset ไม่เกิน 25MB, ภาพไม่เกิน 40MP, แปลง WebP 1800×2400 fit inside ไม่ครอป เอกสารคง bytes ต้นฉบับ ตรวจ MIME และ PDF/Office ZIP signatures ภาพ legacy IP 202.29.80.54 ถูกอ่านจาก path uploads เดียวกันบน HTTPS official host เท่านั้นและต้องสำเร็จจริง ไม่ fetch IP

Adapter server-only ตรวจ Zod schema และ sanitize HTML ซ้ำขณะอ่าน ลบ script/style/form/iframe/event handlers และ CSS Elementor ปรับ heading ภายในเป็น h2, จำกัดรูป local, remap ลิงก์หน้าคณะ/หมวดข่าว/บุคลากรไป native routes ไม่ทำ unrestricted proxy ไม่มี request ไปต้นทางขณะเปิดหน้า snapshot ลิงก์ Google Drive/TikTok/Anyflip/Maps เป็นสื่อหรือระบบภายนอกที่มาจากต้นฉบับ จึงยังเปิดระบบนั้นโดยตรงผ่านลิงก์ ไม่โหลด embed tracker ในหน้า

ขอบเขต: ย้ายหน้าเมนูและเอกสารข้างต้นเข้าระบบใหม่ ไม่แก้ฐานข้อมูล/เว็บ live และไม่อ้างว่าย้าย WordPress ทั้งระบบแล้ว ระบบข่าวเดิมยังอ่าน public REST adapter และลิงก์อ่านบทความ/อ้างอิงที่ไม่ได้เป็นเมนูยังเป็นต้นทางตามสัญญาเดิม การตัด dependency ข่าวออกจาก WordPress ทั้งหมดเป็นงานย้าย editorial backend ต่อไป

## YouTube curriculum video — 14 ธันวาคม 2569
เพิ่มวิดีโอตาม URL ที่ผู้ใช้ระบุ https://www.youtube.com/watch?v=x_nQ08CUACU ในหมวดการเรียน ระหว่างหลักสูตรและ CTA สมัครเรียน ตรวจ oEmbed สาธารณะของ YouTube ได้ 200 ชื่อ “หลักสูตรที่เปิดสอนระดับปริญญาตรี คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม” ช่อง scitech psru ไม่ดาวน์โหลด/รีโฮสต์วิดีโอ ไม่ใช้ API key

ใช้ iframe https://www.youtube-nocookie.com/embed/x_nQ08CUACU พร้อม autoplay=1, mute=1, playsinline=1, controls=1, hl=th และ lazy loading แสดงลิงก์ดูบน YouTube เสมอและบอกเปิดเสียง/หยุดได้จาก native player ไม่มี iframe API script ใน parent และไม่ซ่อน controls แก้ CSP frame-src เฉพาะ host+path ของวิดีโอนี้ และ Permissions-Policy autoplay เฉพาะ self กับ youtube-nocookie.com โดยไม่ขยาย script/connect/img host allowlists

อ้างอิงพารามิเตอร์: https://developers.google.com/youtube/player_parameters การ autoplay จริงขึ้นกับนโยบายเบราว์เซอร์และ YouTube/เครือข่าย การตั้ง mute ช่วยให้ browser อนุญาต ไม่รับประกันว่าสตรีมจะเล่นเมื่อเครือข่ายปิดกั้นหรือเจ้าของวิดีโอเปลี่ยนสิทธิ์

สถานะติดตั้งจริง: แอป v2 Running บน58.64.45.45, HTTPตรวจผ่านด้วยresolveเฉพาะเครื่องมือ แต่ authoritative DNS ยังไม่มีชื่อและSSLยังself-signed ไม่ถือว่าเผยแพร่สู่สาธารณะสำเร็จ ดู docs/GO_LIVE.md
