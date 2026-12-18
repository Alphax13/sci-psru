# Roadmap

- เพิ่มการจัดการเอกสารและกรองหมวดที่ /downloads ทั้งสองรุ่นแล้ว ก่อนใช้งานบนโฮสต์ให้ตรวจขนาดอัปโหลด PHP และทดสอบการสำรองข้อมูลพร้อมไฟล์

## แอดมินข่าว Laravel วันที่ 17 ธันวาคม 2569

รวมรายการ WordPress แบบอ่านอย่างเดียวกับ CMS ในเครื่อง เพิ่มตัวกรองและ Tiptap สำหรับฉบับไทย อังกฤษ และจีน ก่อนนำขึ้นโฮสต์ให้ตรวจการตั้งค่าเส้นทาง WordPress และทดสอบสิทธิ์เข้าถึงสื่อในสภาพแวดล้อมปลายทาง

## 16 ธันวาคม 2569

แก้กรณีข่าวหายบน Next.js เมื่อฐานข้อมูลว่าง เชื่อม WordPress ทั้งสองรุ่น เพิ่มตัวเลื่อนข่าวแบบควบคุมเองและแยกสีทางลัดทั้งหกบริการ

เพิ่มภาพเคลื่อนไหววงโคจรพร้อมปุ่มหยุดและเล่นต่อในหน้าแรก ใช้การแสดงการ์ดเหลื่อมเวลาและเอฟเฟกต์ตอบสนองต่อเมาส์กับคีย์บอร์ด

เพิ่มอะตอม Three.js ตอบสนองต่อเมาส์และการเลื่อน ใช้ Lenis ในหน้าสาธารณะ แถบความคืบหน้าการอ่าน และปรับขนาดตัวอักษรในหน้าข่าว ควรตรวจประสิทธิภาพบนอุปกรณ์พกพาจริงก่อนเปิดใช้งาน

เพิ่ม WordPress สาธารณะในรุ่น Laravel ย้ายข่าวมาใต้ทางลัด ปรับภาพและลำดับการอ่านบนมือถือ ขั้นต่อไปตรวจ routing บทความและ uploads เดิมบน staging ก่อนสลับโดเมน

## เปลี่ยน deployment เป็น PHP แบบ ETMS — 15 ธันวาคม 2569

ผู้ใช้เลือก static frontend + Laravel/PHP หลังตรวจ ETMS เพิ่ม frontend/backend และเครื่องมือแพ็กไฟล์+vendor+SQL สำหรับ File Manager/phpMyAdmin รักษา Node profile ไว้เป็นระบบต้นทางสำหรับ export ไม่ใช้ Nodeบนโฮสต์สำหรับแพ็กปัจจุบัน

ทดสอบ static export37หน้า, PHP6tests/45assertions, Node70tests และ browser lifecycle ในเครื่องแล้ว สร้าง ZIPและprivate migration exporter พร้อมคู่มือ env/File Manager/phpMyAdmin/update/rollback ยังไม่รัน Apache/MySQL/cPanel จริงหรือ deploy คงข้อรับรองข้อมูล/สิทธิ์ API และการอนุมัติสลับ WordPress ไว้ตามเดิม

## cPanel Standalone / no-SSH deployment — 15 ธันวาคม 2569

เตรียม output standalone + Passenger wrapper, Linux GitHub Actions แบบระบุ Node เต็มจากโฮสต์, deploy:zip พร้อมคัดลอก static/public/schema/native dependencies, isolated smoke/CMS tests และตรวจ ZIP extraction; เพิ่ม health endpoint กับ DEPLOYMENT.md สำหรับ File Manager/env/update/rollback ไม่เปลี่ยน UI หรือ production WordPress

รอ IT ยืนยัน Node/architecture/glibc และ storage permissions ก่อนรัน Linux workflow เพื่อสร้าง dist/sci-website-v2.zip จริง ผล Windows local-validation แยก artifact และไม่ใช้บนโฮสต์ Linux ไม่อ้างว่าเผยแพร่แล้ว ผลทดสอบจริงดู QA.md

## อัปเดตระบบ — 15 ธันวาคม 2569

อัปเดต direct/transitive dependencies เป็นรุ่นล่าสุดที่เข้ากันได้ พร้อม lockfile; คงและ pin ESLint9.39.5/TypeScript6.0.3 เพราะชุด Next lint plugins ยังไม่รองรับ major ล่าสุด แก้ Facebook sync strict types และถอนรายการ/รูปเก่าเมื่อ API คืนชุดสาธารณะว่างสำเร็จ เพิ่ม regression tests และแยก CMS browser tests จาก auto-sync/วิดีโอภายนอก

ตรวจผ่าน lint/typecheck/unit67/67/production build และ CMS Chrome flow พร้อม widths320–1440px ไม่ได้รัน full e2e/axe รอบนี้ รายละเอียด QA.md และ RELEASE.md

งานต่อไป: ติดตาม peer support ของ ESLint10/TypeScript7, ยืนยัน Graph API permissions/contract กับเจ้าของ Page, ทดสอบ Linux/runtime โฮสต์จริง และตรวจเนื้อหา/สำรองกู้คืนข้อมูลก่อนเผยแพร่ ไม่มี deploy ในรอบนี้

## ธันวาคม 2569

หลังบ้าน SQLite และเมนูสามภาษาใช้งานในเครื่องแล้ว ก่อนเปิดจริงต้องตรวจที่เก็บฐานข้อมูลถาวรบนโฮสต์ ยืนยันผู้ดูแล ตรวจเนื้อหาที่ต้องเก็บย้อนหลัง และทดสอบกู้คืนข้อมูลกับไฟล์แนบ ดู [คู่มือหลังบ้าน](CMS.md) สำหรับรุ่นปัจจุบัน

## Phase1 Modern Homepage

เพิ่ม Next.js App Router, strict TypeScript, Tailwind, local fonts, responsive layout, native dialog, quick access6รายการ, live-source WP news filter, verified curriculum snapshot/search/level filter, research news, SMART portal directory, contact/footer/important announcements, preview SEO/security headers, typed server-only adapters และ loading/empty/error states. เก็บ index.html เดิม ไม่มีการ deploy

ผล acceptance และ test จริงอยู่ใน QA.md; production release ยังรอการรับรองข้อมูล/สิทธิ์ภาพ/โดเมนตาม INTEGRATION.md ไม่อ้างว่าได้รับอนุญาตแล้ว

## Phase2 Smart News Center

สร้าง `/news` แล้ว พร้อม pagination จาก X-WP-Total/X-WP-TotalPages, server search, หมวดหมู่จริงจาก taxonomy API, original article links ที่ตรวจ URL, query params, empty/unavailable/out-of-range/loading และ preview metadata. เชื่อมจากหน้าแรกและเมนูหลัก คงการนำระบบรายงานความสะอาดออก ผลทดสอบจริงดู QA.md

การติดตาม traffic/outage ใน staging, editorial review และการอนุญาต production ยังต้องดำเนินการตาม INTEGRATION.md ไม่มีการ deploy ในงานนี้

## Phase3 Curriculum Explorer

สร้าง `/programs` และ detail routes12รายการจากรายชื่อที่ตรวจในหน้าofficialแล้ว พร้อมsearchชื่อ/ปี,levelfilter,source-awareoverview/careers,PDFlinksและเลขหน้า,unknown/review-required/unavailable/404. ตรวจPDF10ไฟล์ ใช้สรุป9รายการ; ไม่เผยแพร่คำสรุปสาธารณสุขศาสตร์ที่มีcoverขัดแย้งหรือบัณฑิตศึกษาที่ไม่มีเอกสาร. homepage/nav/footerเชื่อมเข้าระบบใหม่; ผลQAดูQA.md

ยังต้องให้เจ้าของหลักสูตรรับรองสถานะเปิดสอนปัจจุบัน/รอบรับสมัคร,แก้เอกสารสาธารณสุขศาสตร์,เพิ่มเอกสารบัณฑิตศึกษาและรับรองฉบับที่ใช้จริง พอร์ทัลรับสมัครต้องloginจึงไม่คัดข้อมูลหลังauthหรืออ้างสถานะเปิดรับจากปีหลักสูตร. ข้อมูลที่ขาดยังไม่ถือว่าผ่านรับรองproduction

## Phase4 Research & Innovation

สร้าง `/research` แล้ว พร้อมค้นหาชื่อ/วารสาร กรองปีและฐานข้อมูล/ประเภท แบ่งหน้าจากพอร์ทัลสาธารณะจริงและเปิดรายละเอียดต้นทาง. แยกข่าววิจัยWordPressจากผลงาน ตรวจเฉพาะlistmetadata ไม่คัดstudent/contact/proposals/files และไม่แสดงmetrics. ผลQAดูQA.md

ยังไม่มีpublicresearchJSONAPIที่มีสัญญายืนยัน จึงใช้publicHTMLadapterที่ตรวจschemaและfailclosedเมื่อcontractเปลี่ยน ต้องเจ้าของรับรองreusepermission/trafficและให้stablepublicAPIก่อนproductionintegrationที่รับรองระยะยาว. Metricsยังซ่อนจนมีsource/period/unit/calculationที่อนุมัติ ไม่ถือว่าผลการทดสอบคืออนุญาตdeploy

## Phase5 SCI SMART

สร้าง `/services` แล้ว: directory5บริการผ่านพอร์ทัล, navigation/home/footer integration, public TQF read-only adapter, empty/unavailable/loading states, source/เวลาตรวจรูปแบบ และ fail-closed contract. คง login/authorization/workflow ต้นทาง ไม่มี SSO หรือข้อมูลภายใน และไม่เพิ่มระบบรายงานความสะอาด

ตรวจ endpoint TQF ได้ HTTP200 แต่ dataว่าง จึงยืนยันได้เฉพาะ empty response schema เท่านั้น การแสดงเอกสารจริงยังถูกปิดจนได้ published-record schema, URL contract และสิทธิ์เผยแพร่จากเจ้าของระบบ ไม่ถือว่าการเปิด endpoint สาธารณะหรือผ่าน QA เป็นอนุญาต production รายละเอียด PHASE5.md/INTEGRATION.md และผลทดสอบ QA.md

## ขั้นถัดไปก่อน production

ขอเอกสาร public API และตัวอย่าง published record ที่อนุญาตจากเจ้าของ SCI SMART; ตรวจ schema/fields/URL/permissions ก่อนเปิดรายการ TQF. รับรองข้อมูลหลักสูตร/สิทธิ์ภาพ/โดเมน และ staging review ตาม integration checklist. การ deploy ยังต้องได้รับคำอนุญาตจากผู้ใช้ ไม่มี Phase6 ที่กำหนดไว้ใน AGENTS.md

## ระยะเสริม — ความพร้อมก่อนเผยแพร่

เพิ่มboundedresponse readerร่วม3adapters, จำกัดWordPress2MB/12posts/100categories, MIME/UTF8/streamvalidation, credentialsomit และcentralpublicationconfigสำหรับmetadata/robots/sitemap/header. เพิ่มverify/check:release/measure:performanceและRELEASE.md พร้อมunit/browserregression ตามPHASE6.md. ผลรันจริงในQA.md

ยังไม่ถือว่าproductionapprovedหรือเพิ่มscopeภายในSCI SMART ข้อรับรองข้อมูล/สิทธิ์/API/โดเมนและuserdeployapprovalยังค้างตามเดิม

## ปรับสีหน้าแรก — 14 ธันวาคม 2569

ปรับ visual layer ตามแนวทางเว็บมหาวิทยาลัย: heroทอง ภาพจริงเด่นขึ้น ทางลัดบริการแยกสี ข่าวพื้นที่เปิด หลักสูตรพื้นฟ้า วิจัยเขียวเข้ม SMARTรายการเปิด ทดสอบและภาพอยู่ใน QA.md; ไม่เพิ่มข้อมูลสถาบันและไม่ deploy

ขั้นต่อไปสำหรับการเลิก WordPress: ตัดสินใจระบบจัดการเนื้อหาและworkflowผู้เขียน/ผู้ตรวจ กำหนดpublic API/สิทธิ์/hosting แล้ววางแผนย้ายข่าว ภาพ เอกสารและURL redirects ตาม INTEGRATION.md. ยังไม่ถือว่าระบบใหม่หรือการย้ายข้อมูลเสร็จแล้ว

## บุคลากร — 14 ธันวาคม 2569

เพิ่มเมนูและ `/personnel` ดึงผู้บริหาร/ประธานหลักสูตร/สายวิชาการ/สายสนับสนุนจากHTMLสาธารณะ4หน้า พร้อมรูปจริงที่เก็บในโครงการ, typedvalidatedsnapshotและsearch/filterแบบURL การแสดงหน้านี้ไม่พึ่งWordPressแล้ว ข้อมูล147รายการไม่ใช่จำนวนบุคคลไม่ซ้ำ ไม่อ้างว่าข้อมูลsourceเป็นสถานะการจ้างปัจจุบัน ขั้นต่อไปให้เจ้าของข้อมูลตรวจรายชื่อและกำหนดworkflowการปรับปรุงในCMSใหม่ก่อนproduction

Motionตามคำขอผู้ใช้:เพิ่มhero/viewport/hovereffectsด้วยMotion15.0.2,cleanupตามrouteและquery,รองรับreducedmotionและยังอ่านserverHTMLได้เมื่อไม่มีJavaScript ตรวจร่วมกับหน้าบุคลากรก่อนส่งมอบ ไม่มีdeploy

## Facebook — 14 ธันวาคม 2569

เพิ่มofficialtimelineในหน้าแรกพร้อมresponsive/lazy/retry/fallbackและflagปิดembed ไม่พึ่งWordPress. ทดสอบเพจจริงว่ามีโพสต์แสดงผ่านplugin. งานnativeFacebookpostcardsยังไม่เริ่ม: ต้องมีPageID,server-sidePageAccessTokenและสิทธิ์อ่านที่ยืนยันก่อนจึงเพิ่มadapter/cache/mediahandling ไม่ถือว่าPagePluginคือการนำเข้าข้อมูลแล้ว

## Facebook cards / student admission / album slideshow — 14 ธันวาคม 2569

เปลี่ยนtimelineเป็นกริดFacebook5previewจริงพร้อมlocalimagesและverifiedsnapshotตามreferenceที่ผู้ใช้ให้ (เลือกFacebookเท่านั้น). เพิ่มรูปนักศึกษาต้นฉบับคู่CTAสมัครเรียน และslideshow8ภาพขนาดเต็มที่อ่านสาธารณะได้จากอัลบั้ม1362321582594163. มีPlay/Pause,previous/next,thumbnails,keyboard/swipe,ReducedMotionและsourcephotolinks. เป็นmanualsnapshotsพร้อมcheckedAt ไม่ใช่APIสดหรือexportครบอัลบั้มทั้งหมด ขั้นต่อไปคือยืนยันownerworkflowและเชื่อมauthorizedGraphAPIหากต้องการอัปเดตอัตโนมัติ

- เพิ่มเมนูเกี่ยวกับคณะครบ 6 รายการจากเว็บไซต์เดิมแล้ว ทั้ง desktop/mobile ขั้นต่อไปหากย้ายออกจาก WordPress ทั้งหมด: ตรวจและนำเข้าเนื้อหา history, vision, structure, symbol, board และข้อมูลสาธารณะ พร้อมตรวจไฟล์แนบ/ลิงก์ย้อนหลัง การเพิ่ม dropdown ครั้งนี้ยังใช้ปลายทางทางการเดิม

- ปรับ information architecture หน้าแรกเป็นหมวดการเรียน, ข่าวสาร/กิจกรรม, วิจัย และบริการดิจิทัลแล้ว รวมสื่อข่าวและอัลบั้มไว้ต่อกัน และย้าย CTA นักศึกษาเข้าหมวดหลักสูตรโดยคงข้อมูลเดิม

- ตามคำขอย้ายปลายทางเมนูเข้าเว็บใหม่: นำเข้าเนื้อหา 13 หน้า + หน้ารวม gallery พร้อม 45 เอกสารและ 23 รูปแล้ว แทนข้อจำกัด About menu เดิม มี native routes และ local snapshot พร้อม reimport script ขั้นต่อไปสำหรับเลิก WordPress ทั้งระบบคือย้ายงานเขียน/บทความข่าวและระบบจัดการเนื้อหา ซึ่งยังไม่เปลี่ยน backend ในงานนี้

- เก็บรายละเอียดหน้าคณะกรรมการ: แยก 2 ชุดเป็นตารางชื่อ/ตำแหน่ง พร้อมหัวคอลัมน์และเส้นแบ่งแถว คงข้อมูลต้นฉบับครบและจัดแนวให้อ่านง่ายบนมือถือ

- เพิ่มวิดีโอ YouTube ที่ผู้ใช้ระบุไว้ในหมวดหลักสูตร พร้อม muted autoplay, native controls, inline playback และ CSP เฉพาะวิดีโอนี้ ไม่มี credentials เพิ่ม

- เตรียม source ZIP / app.js / คู่มือ CPANEL.md สำหรับ Application Manager แล้ว บัญชีผู้ใช้ไม่มี Terminal/SSH จึงต้องให้ IT ตรวจ runtime/build บน Linux และเตรียมโดเมนทดสอบก่อน register ยังไม่เปลี่ยนโดเมนหรือย้ายฐานข้อมูล

- คำขอล่าสุด: เว็บใหม่แทนหน้าสาธารณะโดยคง WordPress เป็นหลังบ้าน ตรวจ Meridian Web Apps จริงแล้วและเริ่ม deploy ทดสอบแยก ขั้นต่อไปตรวจ build/HTTPS จริง สำรองและตรวจ route แบ่ง Node/PHP เพื่อคง wp-admin, wp-json, uploads, permalink และ ETMS ก่อนสลับโดเมนหลัก

- แอป v2 บน cPanel ขึ้น Running และ HTTP smoke checks 7 paths ผ่านแล้ว ค้าง authoritative DNS A record v2.science.psru.ac.th → 58.64.45.45, trusted SSL และ server routing ก่อนเปิดแทน WordPress ดู docs/GO_LIVE.md
