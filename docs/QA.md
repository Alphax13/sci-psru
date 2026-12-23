# QA — Phase1 Modern Homepage

## Laravel CMS

ใช้ npm run test:php และ npm run test:php:browser หลัง build frontend โดยตั้ง PHP_BINARY ให้ชี้ไปยัง PHP ที่มี GD และ PDO SQLite สคริปต์เบราว์เซอร์ใช้ SQLite ชั่วคราว กำหนด ADMIN_SHOTS เป็นโฟลเดอร์ปลายทางเมื่อต้องการบันทึกภาพ หน้ารายการ 10 เมนูตรวจความกว้าง 320, 375, 768, 1024 และ 1440 พิกเซล การทดสอบ CRUD และสิทธิ์ไม่ใช้ฐานข้อมูล MySQL จริง


## ดาวน์โหลดเอกสาร

Playwright (Browser plugin not available) ตรวจ Next.js ที่ 320, 375, 768, 1024 และ 1440 px ทดสอบเพิ่ม PDF เผยแพร่ กรองหมวด ดาวน์โหลด ลบ และตรวจ 404 ด้วย npm run test:cms ใช้ CAPTURE_DOWNLOADS=1 เพื่อบันทึกภาพ [แอดมิน](downloads-admin.png) [เดสก์ท็อป](downloads-1440.png) [มือถือ](downloads-375.png) ทดสอบ Laravel API ด้วย SQLite ในหน่วยความจำ ไม่ได้ทดสอบ MySQL ของ XAMPP

## วิจัยและหน้าแรก 17 ธันวาคม 2569

ทดสอบเว็บ PHP พอร์ต 3088 ใน Edge ที่ 320, 375, 768, 1024 และ 1440 พิกเซล หน้า Research ไม่มีหน้าล้นแนวนอน พบ 12 ผลงานก่อนกรองและ 4 ผลงานเมื่อค้น Tree ในรอบตรวจ หน้าแรกมีข่าววิจัย 5 รายการ ฟอนต์หัวข้อข่าวและ SCI SMART ตรงกัน อัลบั้มเลื่อนจากภาพ 1 ไป 2 และค้างเมื่อกดหยุด รองรับ reduced motion ตรวจแล้วไม่พบข้อความวันที่ดึงข้อมูลในหน้าบุคลากร Lint และ build:php ผ่าน PHPUnit ผ่าน 10 การทดสอบ 88 ข้อ

## บุคลากรและหลักสูตร 17 ธันวาคม 2569

ตรวจ Edge ที่ 320, 375, 768, 1024 และ 1440 พิกเซล รวมเมนูย่อยผู้บริหาร ประธานหลักสูตร สาขาวิชา และสายสนับสนุน ตรวจรายการหลักสูตร 12 รายการและหน้าแก้ไข ทดสอบบันทึกหน่วยกิต คำอธิบาย ตำแหน่งและระดับด้วย SQLite ชั่วคราวแล้วตรวจหน้าสาธารณะผ่าน Playwright สำเร็จ ผ่าน lint และ build:php รวม TypeScript และ PHPUnit 10 การทดสอบ 87 ข้อ

## แอดมินข่าว Laravel วันที่ 17 ธันวาคม 2569

- ทดสอบ XAMPP ในเครื่องด้วย Playwright และ Edge พบข่าว WordPress 108 รายการและ CMS 0 รายการในขณะตรวจ หน้าแอดมินและหน้าเขียนข่าวไม่มีแถบเลื่อนแนวนอนที่ 320, 375, 768, 1024 และ 1440 พิกเซล
- npm run build:php รวม TypeScript และ npm run lint ผ่าน ทดสอบ PHP ด้วย PHPUnit ผ่าน 8 การทดสอบ 74 ข้อ ตรวจข้อมูลสามภาษาและการกรอง HTML ใน MySQL ด้วยธุรกรรมที่ย้อนกลับหลังทดสอบ
- npm run test:php:browser ผ่านด้วย SQLite ชั่วคราว ทดสอบร่างข่าว ภาพปก เผยแพร่ เปิดอ่านภาษาอังกฤษพร้อมตัวหนา เก็บเข้าคลัง และสิทธิ์เข้าถึง บน XAMPP เครื่องนี้ใช้ PHP_BINARY=C:/xampp/php/php.exe, TEST_LOAD_GD=1 และ TEST_BROWSER=msedge

## ข่าวและทางลัดทั้งสองพอร์ต 16 ธันวาคม 2569

ทำซ้ำอาการ “ยังไม่มีข่าวในหมวดนี้” ได้บน Next.js 3000 ก่อนแก้ หลังแก้ Chrome พบข่าว 108 รายการบน 3000 และ 3088 ทดสอบปุ่มก่อนหน้าและถัดไป กรองหมวด หน้าแรกของคลังและหน้า 12 รวมถึงหมวด 7 ที่มี 14 ข่าว ภาพตรวจใน artifacts/news-3000.png, news-3088.png และ news-phone.png มีการทดสอบด้วย SQLite ชั่วคราวใน tests/public-news.test.ts

## แอนิเมชันหน้าแรก 16 ธันวาคม 2569

Chrome บน Windows ผ่าน Playwright และ SwiftShader ตรวจภาพอะตอมสองเฟรมห่างกัน 400 ms ภาพเหมือนกันเมื่อหยุดและต่างกันเมื่อเล่นต่อ ตรวจสถานะ CSS ของเส้นแสงและปุ่มด้วยเมาส์และ Enter เปิด reduced motion แล้วปุ่มหายและเหลือ SVG ตรวจความกว้าง 320, 375, 768, 1024 และ 1440 px ภาพตัวอย่างอยู่ที่ artifacts/animation-desktop.png และ artifacts/animation-mobile.png

## Three.js และการเลื่อนหน้า 16 ธันวาคม 2569

ตรวจ Chrome ผ่าน Playwright บนเว็บพอร์ต 3088 ที่ 320/375/768/1024/1440 px ไม่พบความกว้างเกินจอ ทดสอบ WebGL 2 ผ่าน SwiftShader และปิด WebGL แยกกัน ยืนยันโมเดลและ SVG สำรองตามลำดับ เมื่อจำลอง reduced motion ไม่มี canvas, Lenis หยุด และ scroll-behavior กลับเป็น auto การเลื่อนล้อเมาส์ 480 px ที่ DPR 1 ตรวจพบตำแหน่งระหว่างทางและหยุดที่ 480 px แถบอ่านเปลี่ยนตามระยะ ลิงก์ #news เลื่อนไปใต้เมนู ภาพอยู่ใน artifacts/three-desktop.png และ artifacts/three-mobile.png ยังไม่ได้วัด FPS หรือทดสอบบนโทรศัพท์จริง

## WordPress และหน้าเว็บ วันที่ 16 ธันวาคม 2569

Laravel ผ่าน 7 tests 57 assertions รวมจำลอง WordPress สองหน้า ข่าวป้องกันด้วยรหัสผ่าน ลิงก์ภายนอก หมวด ค้นหา การผสมข่าวท้องถิ่น และใช้แคชเมื่อเกิด HTTP 503 ทดสอบแยกด้วย Chrome บนพอร์ต 3088 กับข้อมูลจริง พบ 108 ข่าว 12 หน้า หมวด 7 มี 14 ข่าว เปิดหน้าแรก หน้าข่าว หมวดวิจัยและหน้าสุดท้ายที่ 320/375/768/1024/1440 ไม่มี horizontal overflow ภาพตรวจอยู่ใน artifacts/hero.png, news.png, mobile.png และ mnews.png ยังไม่ได้ทดสอบ Apache จริง

## Static/PHP deployment แบบ ETMS — 15 ธันวาคม 2569

ผู้ใช้เลือกย้ายจาก Node standalone เป็น static frontend + Laravel/PHP หลังตรวจ E:/PSRU-ETMS แบบอ่านอย่างเดียว ไม่มีการแก้ ETMS/WordPressจริง สภาพแวดล้อม local Windows, Node26.13.0, PHP8.3.37, Laravel12.77.0, Chrome ผ่าน Playwright (Browser plugin not available) ใช้ SQLite ชั่วคราวทดสอบ PHP API ไม่ใช้ฐาน CMSจริง

- `npm run verify` ผ่าน lint ไม่มี error/warning, typecheck, Node/unit70/70 (รวม read-only migration exporter) และ Node profile production build เพื่อรักษาระบบต้นทางเดิม
- `npm run build:php` ผ่าน static export37หน้าและ normalize static RSC paths35รายการ สร้างภาพ/เอกสาร/public/_nextครบ ไม่ต้อง Node runtime บนโฮสต์
- `npm run test:php` ผ่าน6tests/45assertions: session login/logout, private admin401, draft isolation, literal body/XSS, images/extra categories, revision409, invalid-image422 rollback, HTML sanitize/audit, TQFไม่แสดงเอกสารที่ยังไม่ยืนยัน, researchไม่คัดcontacts, Facebook public sync/empty withdrawal/error preservation และ sitemap
- PHP browser flow ผ่าน: login → CSRF419เมื่อไม่มีtoken → invalid imageแล้วรักษาข้อมูลกรอก → draft → publish → category/search → detail/raw scriptเป็นข้อความ → archive/image404 → แก้บริการเห็นผลสาธารณะ → อัปโหลดรูปบุคลากร → widths320/375/768/1024/1440ไม่overflow → mobile menu → logout ไม่มี pageerror ชุด UI ใช้ fixtureเฉพาะ YouTube/TQFเพื่อไม่พึ่ง upstream ไม่ใช่ผลยืนยัน playback/APIจริง
- ดูภาพ `%TEMP%/sci-php-admin-375.png` และ `%TEMP%/sci-php-home-1440.png` ด้วย image viewer แล้ว พบตาราง adminมือถือแน่นเพราะตก class เดิม แก้ให้ใช้ cms-news/cms-heading/cms-primary และ six-column semantic table ตามเดิม แล้วทดสอบ browser ซ้ำผ่าน
- `npm run deploy:zip` สร้าง ETMS-style staging website/sci-api/public-sci-api/SQL/env example + production vendor no-dev และ ZIP integrity ผ่าน มี README-UPLOAD อธิบายปลายทาง ไม่มี .envจริง/ฐานSQLite/secret/session/development storage/cache ในชุด
- exporter unit ใช้ฐานสังเคราะห์ ตรวจข่าวร่าง/รูป/personnelคงครบ ต้นฉบับไม่เปลี่ยน และ session tokenไม่ติดSQL ห้ามใช้ exportส่วนตัวนี้เป็นpublicdeploymentartifact
- workflow cpanel-php.yml parse YAML ผ่าน แต่ยังไม่ได้ executeบน GitHub; PHP syntax checks ของ source adapters ผ่าน

ข้อจำกัดที่ยังไม่ยืนยัน: ยังไม่ทดสอบ MySQL/Apache/cPanelจริง, ไม่รัน GitHub Actionsจริง, ไม่ใช้ Graphtokenจริง และไม่ทดสอบ live reuse permissions ของ research/TQF ใหม่ ไม่รัน full public-page E2E/axe/performance ในรอบนี้ Static news detailเป็นHTMLshell200และโหลดAPI404เมื่อถอนข่าว จึงไม่มีSSRmetadata/HTTP404เฉพาะข่าวเหมือนเดิม ต้องประเมินSEOก่อนเปิดจริง ไม่มีlive deployหรือmigrationฐานจริง

ยืนยันชุดส่งมอบล่าสุด: npm run deploy:zip ผ่านครบ รวม navigation แบบ Next Link ไปหลักสูตร/รายละเอียด และแยก article404 ออกจาก API503 outage บน UI; ZIP dist/sci-website-v2.zip ขนาด18,839,585bytes SHA256 321852e3bee118d0bd05b9482d7bf4360c2d7e1062b0c71210af417ac463bbb1 ตรวจไม่พบ .envจริง/.phpunit cache/SQLite/รหัสfixture และเก็บ empty runtime directories สำหรับ sessions/views/logs/bootstrap-cache ในZIPครบ

เพิ่ม smoke-php-package.py แตก ZIP แล้วจัด Home/public_html/sci-api เหมือน cPanel ใน temp directory ใช้ vendor no-dev จากZIPจริง เริ่ม Laravelด้วยSQLiteสังเคราะห์ ตรวจhealth/site/sitemap/staticpages/assets/robots ผ่าน โดยไม่พึ่งbackend/vendorจากsource และไม่ใช้DBจริง ผลนี้ไม่ใช่การทดสอบApache/MySQLจริง

## Passenger Standalone package — 15 ธันวาคม 2569

ตรวจ repo/routes/dependencies/git ก่อนแก้และรักษางานค้างเดิมไว้ ไม่แก้ UI หรือ live WordPress ใช้ Next output standalone พร้อม app.js โหลด generated server.js และ native/schema tracing includes ตามเอกสาร Next ไม่ใช้ custom server กับ standalone

- `npm run verify` หลังเปลี่ยน standalone ผ่าน: lint ไม่มี errors/warnings, typecheck ผ่าน, unit69/69 และ production build ผ่าน รวม dynamic GET /api/health และ routes CMS เดิม
- Runtime guard unit ตรวจ package ไม่ครบ/OS/CPU/Node ต่างจาก manifest แล้วหยุดก่อนเริ่ม server; health unit ตรวจ generic503 เมื่อ DB path ใช้ไม่ได้ และ200เมื่อ storage ใช้งานได้ ไม่แสดง path/exception
- `TEST_BROWSER=chrome npm run deploy:zip -- --local-validation` ผ่านบน Windows/Node26.13.0: build → copy standalone/public/static/schema/native → ย้ายไป temp นอก repository → sharp สร้าง WebP และ node:sqlite query → health/SSR/13 URL รวม admin/program detail/local assets → CMS browser draft/publish/archive/auth/personnel image/service editing/width320–1440 → ZIP integrity → extract อีกโฟลเดอร์ → native/HTTP smoke ซ้ำผ่าน
- พบ sharp tracing เก็บ .node แต่ตก DLL ใน Windows package จึงเพิ่ม `node_modules/@img/**/*` เฉพาะ native namespace เพื่อคัดไฟล์ platform libraries ที่ติดตั้งจริงครบ Linux runner จะติดตั้ง optional sharp-linux/libvips-linux ตาม OS; ยังไม่อ้างว่าทดสอบโหลดบน Linux แล้ว
- Browser tests สร้าง image cache ขณะตรวจ จึงลบเฉพาะ stage/.next/cache ก่อนแพ็ก ไม่รวม dev cache/env จริง/DB/git history ใน ZIP และปล่อย artifact สู่ dist หลังทดสอบ ZIP ที่แตกแล้วผ่านเท่านั้น
- ผล Windows local ZIP ครั้งแรกที่ผ่าน: 2033 files / 22,496,661 bytes, SHA256 fcff1e286c69ee45e0840dd6e435c28380d6047eb043dfb0433e3c504a77167e (build ID เปลี่ยนเมื่อ rebuild) manifest platform=win32, hostingCandidate=false อยู่ dist/local-validation/ ไม่ใช่ Linux hosting artifact
- ทดสอบ `npm run deploy:zip` ปกติบน Windows แล้วถูกปฏิเสธตาม guard ไม่สร้าง dist/sci-website-v2.zip ที่ใช้ platform ผิด

ข้อจำกัด: เครื่องนี้มี wsl.exe แต่ยังไม่มี WSL/Linux ที่ติดตั้งและไม่มี Docker; ยังไม่รัน GitHub Actions หรือ Passenger บนมหาวิทยาลัย Nodeรุ่นเต็ม/CPU/glibc ของโฮสต์ยังไม่ทราบ **ยังไม่มี dist/sci-website-v2.zip สำหรับ Linux ที่ตรวจผ่านจริง** ต้องให้ IT ยืนยัน runtime แล้วรัน workflow Linux ตาม DEPLOYMENT.md ก่อนนำไปโฮสต์ ไม่ได้รัน full public-page E2E/axe/performance ในรอบนี้ ไม่มี deploy/เปลี่ยน routing/migration production

ยืนยันรอบสุดท้าย: workflow YAML parse ผ่านด้วย js-yaml (12 steps, ubuntu-22.04) แต่ยังไม่ได้ execute บน GitHub; local-validation pipeline หลังปรับ cleanup ผ่านซ้ำ ได้ ZIP2033ไฟล์/22,496,684bytes SHA256 6b4bbce7b139e20ebacc574143c8a428706be8eb4ce2e19ce2db58e06d171ec0 และ smoke จาก ZIP ที่แตกแล้วผ่าน ไม่มีการทดสอบ Passenger จริงแทนด้วยผลนี้

## Dependency refresh และ Facebook sync — 15 ธันวาคม 2569

Environment: Windows, Node26.13.0 / npm11.20.0, Next production build; Browser plugin not available จึงใช้ Playwright กับ Chrome ที่ติดตั้งอยู่ ไม่ได้ดาวน์โหลด browser ใหม่ CMS ใช้ localhost พอร์ตสุ่มและ SQLite ใน temp directory ซึ่งลบหลังทดสอบ ไม่แก้ฐานหลัก

- `npm run verify` หลังอัปเดต dependencies ผ่าน: lint ไม่มี error/warning, typecheck ผ่าน, unit/adapter 67/67 และ production build ผ่าน
- `npm ls --depth=0` และ `npm ls eslint typescript --all` ผ่าน ไม่มี invalid peers; npm outdated เหลือเฉพาะ ESLint10/TypeScript7 ที่ชุด config ปัจจุบันไม่รองรับ รายละเอียด RELEASE.md
- `npm audit --json` หลังอัปเดตรายงาน 0 vulnerabilities ไม่ถือเป็นการรับรองความปลอดภัยทั้งหมด
- `TEST_BROWSER=chrome npm run test:cms` ผ่าน: login → draft → invalid image/error และรักษาข้อความ → publish พร้อมหมวดเพิ่มเติม → ค้นหา/อ่านข่าวและรูปสาธารณะ → archive และตรวจข่าว/รูปเป็น404 → แก้บริการ → เปลี่ยน/คง/ลบรูปบุคลากร → ค้นในหลังบ้าน → เมนูมือถือ → logout
- CMS title มี SCI PSRU, เนื้อหาจริงแสดง, ไม่พบ framework portal และไม่มี pageerror ตลอด flow; ไม่ได้รวบรวม console warnings/errors ทุกชนิดในรอบนี้ ตรวจ overflow 320/375/768/1024/1440px ผ่าน
- ภาพหลังบ้านที่ 375/1440px เก็บนอก repo ที่ `%TEMP%/admin-mobile.png` และ `%TEMP%/admin-test.png` ตรวจด้วย image viewer แล้ว ภาษาไทยห่อได้และอ่านเมนู/ตารางได้ ภาพเป็นข้อมูลทดสอบในฐานชั่วคราว
- ทดสอบ sync เพิ่มด้วย HTTP fixtures: ไม่ fetch เมื่อขาด credentials, เก็บเฉพาะ published/public, ปฏิเสธ Page/URL/ID ผิดและรายการซ้ำ, รักษา snapshot เมื่อ outage, เก็บชื่อ/สถานะซ่อนจากผู้ดูแล และถอนโพสต์/รูปเก่าเมื่อ API สำเร็จแต่ไม่มีโพสต์สาธารณะ

พบอุปสรรคและแก้: sandbox ทำให้ tsx อ่าน userInfo ไม่ได้ (uv_os_get_passwd ENOMEM) จึงรัน verify นอก sandbox; ไม่มี Playwright Chromium จึงใช้ Chrome; CMS เดิมรอ iframe YouTube จน timeout จึงใช้ fixture เฉพาะวิดีโอ และรอ streaming service content ก่อนตรวจ ไม่ใช้ผลนี้ยืนยัน playback จริง

ขอบเขตที่ยังไม่ตรวจ: ไม่รัน full e2e suite/axe/performance รอบนี้ ไม่ทดสอบ Graph API ด้วย token จริง ไม่อ้างว่าบริการวิจัย/TQF หรือ live site ถูกตรวจซ้ำผ่าน การเปิด official site ทาง web tool พบ verification page และพอร์ทัลสองแห่งอ่านไม่ได้ สิทธิ์ reuse/schema/non-empty TQF และ Linux/โฮสต์จริงยังต้องยืนยันก่อนเผยแพร่ ไม่มี deploy

## 15 ธันวาคม 2569 — ภาษาและระบบจัดการ

ชุดทดสอบ CMS เพิ่มการส่งไฟล์ PNG ที่เสียหาย ตรวจข้อความแจ้งข้อผิดพลาดและตรวจว่าหัวข้อกับเนื้อหายังคงอยู่ จากนั้นบันทึกภาพที่ถูกต้อง ตรวจว่าหมวดเพิ่มเติมถูกเก็บและค้นหาได้จากหน้ารวมข่าว ตรวจไฟล์ SQL ของชุดข่าวย้อนหลังด้วยการนำเข้าฐานในหน่วยความจำและตรวจ foreign keys

Chrome ผ่านการสลับภาษาไทย อังกฤษ จีนตัวย่อ การคงค่าหลังรีโหลดและการรักษาคำค้น หน้าแรกทดสอบความกว้าง 320, 375, 768, 1024, 1440 พิกเซล ดูภาพใน language-th.png, language-en.png และ language-zh-CN.png

ทดสอบ npm run test:cms กับฐานชั่วคราวและรหัสสุ่ม ตรวจการเข้าสู่ระบบ ร่างข่าวพร้อมภาพ เผยแพร่ ค้นหาและอ่านข่าว เก็บเข้าคลัง ปิดการเข้าถึงภาพ แก้บริการ ตรวจความกว้างหน้าจัดการ 5 ขนาดและออกจากระบบ ดู admin-test.png สำหรับหน้าจอข้อมูลทดสอบ Next.js อาจส่งสถานะ HTTP 200 เมื่อเริ่ม stream ก่อนแสดงหน้าไม่พบข่าว จึงตรวจข้อความหน้าไม่พบและการไม่แสดงเนื้อหา ส่วนเส้นทางภาพต้องตอบ 404

ชุดทดสอบเดิมที่ต้องมีข่าวหลายหน้าไม่เหมาะกับฐานว่าง การตรวจครั้งนี้ไม่ครอบคลุมการติดตั้ง cPanel จริงหรือการย้ายข่าวจาก WordPress

ตรวจเมื่อ 13 ธันวาคม 2569 (Asia/Bangkok) บน Windows, Node24.19.0, npm11.17.0, Next16.5.1, React19.3.1, TypeScript6.0.3, Tailwind4.3.5

## ผลทดสอบจริง

| รายการ | ผล |
|---|---|
| Production build | ผ่าน; หน้า /, /accessibility, /robots.txt, /sitemap.xml, not-found; homepage ISR15นาที |
| Lint | ผ่าน ไม่มี error/warning จาก source |
| Typecheck strict | ผ่าน |
| Unit/adapter tests | ผ่าน8/8: network failure,403,non-JSON,invalid schema,empty,normalized dates/categories,unsafe media,HTML sanitation,URL restrictions,program snapshot |
| Playwright Chromium | ผ่าน10/10 รอบสุดท้าย10.5วินาที |
| Responsive | ผ่าน320,375,768,1024,1440px ไม่มี horizontal overflow ทั้งหน้าและหลังเลื่อนไปแต่ละ section |
| Page identity/render | title/h1 ถูกต้อง เนื้อหาไม่ว่าง ไม่มี framework overlay หรือ pageerror/console error ใน production ทั้ง5ขนาด |
| Mobile menu | ผ่าน open/Tab loop/Escape/restore focus/aria-expanded/กดหลักสูตรแล้วไป #programs |
| หลักสูตร | กรองปริญญาโท/ทุกระดับ ค้นชื่อ เคมี ไม่พบรายการ และปุ่มแสดงทั้งหมดทำงาน |
| ข่าว | ใช้ข้อมูล WP จริง กดหมวดที่มีในข้อมูลแล้ว aria-pressed และรายการเปลี่ยน |
| Accessibility automated | axe WCAG2A/AA,2.1AA,2.2AA ไม่พบ violations บน desktop และ mobile dialog; ไม่ใช่การรับรองครบทุกข้อ |
| Rendered outage | WORDPRESS_ENABLED=false บน dev3001: ข่าว/วิจัย unavailable ตามจริง,ไม่มีข่าวแต่ง,หลักสูตร/SMARTยังทำงาน |
| Preview SEO/security | noindex header/meta, robots disallow, sitemapไม่มีURLสมมติ, nosniff; accessibility routeเปิดได้ |
| Links | ไม่พบ hrefว่างหรือ # เปล่า, anchor targets มีจริง; ตรวจต้นทางหลักด้วย GET; ไม่ส่งฟอร์มสมัครเรียน/ไม่ล็อกอิน/ไม่ไล่เปิดไฟล์Driveทั้งหมด |
| npm audit --omit=dev | ไม่พบ vulnerabilities ในผลที่ตรวจ |

## Browser และหลักฐาน

เรียก in-app browser ก่อนแล้วได้ `Browser is not available: iab` จึงใช้ Playwright Chromium headless ตามขอบเขตการทดสอบที่ผู้ใช้ขอ Server production `http://127.0.0.1:3000`; outage dev `http://127.0.0.1:3001`. ไม่มีการทดสอบผ่าน production deployment

- [Desktop1440×950](screenshots/home-1440.png)
- [Mobile375×950](screenshots/home-375.png)
- [Mobile dialog](screenshots/mobile-menu.png)
- [Full desktop](screenshots/home-1440-full.png)
- [Full mobile](screenshots/home-375-full.png)
- [Outage](screenshots/outage.png)
- [ภาพแนวคิด](design/homepage-concept.png)

อ่านทั้งภาพแนวคิดและ screenshots รอบล่าสุดด้วย view_image ตรวจ hero/copy, header/nav, Thai typography, สี/contrast, image treatment, section order, card spacing และ mobile menu/overflow. แนวคิดเป็น composite desktop+mobile ไม่ใช่หน้าเดียวตาม viewport จึงไม่อ้าง pixel-perfect comparison ที่1536px ทั้งบอร์ด; ตรวจ render จริงที่1440px และ375px พร้อม responsive5ขนาด. การนำแนวทางภาพมาใช้ตรงกับ design system โดยมี intentional deviations ตาม DESIGN.md และข้อกำหนดผู้ใช้

| จุดเปรียบเทียบ | หลักฐาน/การแก้ไข |
|---|---|
| Copy | h1 ตรงข้อความผู้ใช้ ไม่มี hero eyebrow/metric; แทน SCI SMART admission ที่โมเดลเติมด้วย “สมัครเรียน” |
| Identity/media | ใช้ตราจริงและภาพบัณฑิตที่ตรวจด้วย view_image แทนตราหรืออาคารสมมติ; รูปไม่มี tint |
| Palette | white/navy/gold/blue ตรง token; goldใช้darktext ไม่มีgradient |
| Layout/order | hero/quick/news/programs/research/SMART/contact ตาม AGENTS; แยกหลักสูตรจากข่าวเพื่อรักษาลำดับ |
| Typography | local Thai/English fonts, line-height1.75; แก้หลักสูตร375pxให้หนึ่งคอลัมน์เพื่อไม่แบ่งชื่อยาวเป็นชิ้นเล็ก |
| Cards/icons | quiet borders/radius12–16px, Lucideoutline, featured+recentnews, smart6บริการ |
| Navigation/focus | native dialog+explicitTabloop แก้ failureจากรอบแรกเมื่อโฟกัสหลุดหลังTabครบ; รอบล่าสุดผ่าน |
| Screenshot | แก้ขั้นตอนcaptureให้เลื่อนกลับบนสุดก่อน fullPage เพื่อไม่ให้stickyheaderแสดงกลางภาพจากตำแหน่งscroll |

Above-fold copy audit: ข้อความใหม่เป็น introductory copy/identity/photo provenance ตาม allowed list ใน DESIGN.md; ไม่คงคำ/ข้อมูลที่โมเดลสมมติว่าเป็นข้อมูลทางการ

## Performance observation

[Raw lab observation](screenshots/lab-observation.json) จาก localhost production, desktop engineไม่throttle, cacheอุ่น, หนึ่งรอบต่อviewport, PerformanceObserver:

| Viewport | LCP | CLS | TTFB |
|---|---:|---:|---:|
| 1440×950 | 152ms | 0.00449 | 7ms |
| 375×950 | 112ms | 0.00877 | 4.6ms |

ไม่ใช่เครือข่าย/อุปกรณ์ตัวแทนผู้ใช้จริง ไม่ใช้ยืนยัน Core Web Vitals; event timing ไม่ได้ข้อมูลสำหรับคำนวณ INP. ต้องวัด staging แบบmobilethrottlingและfielddataหลังได้รับอนุญาตเผยแพร่

## ขอบเขตที่ยังต้องตรวจ

- ยังไม่ทดสอบSafari/Firefox/iOS/Androidจริงหรือโปรแกรมอ่านหน้าจอแบบmanualครบflow
- ตรวจ automatic contrast ผ่านaxe แต่ยังต้องทบทวนเนื้อหา/ภาพ/เอกสารและscreenreaderกับผู้ใช้งานจริง
- Loading fallback มีstatusจริงและresponsive; ยังไม่ได้ทำcontrolled delayed-upstream browser testของstreaming fallback
- API outage ผ่านadaptermockและrenderปิดintegration; ไม่ได้รบกวน/ทำให้publicWordPressล่มจริง
- สิทธิ์ภาพ/ตรา,สถานะรับสมัครหลักสูตร,PDFpermissions,privacy policy,domainและประกาศจำเป็นต้องให้คณะรับรองตามINTEGRATION.md
- ESLint9 compatibleกับpluginsที่ติดตั้ง แต่registryแจ้งdeprecated; ติดตามpluginpeercompatibilityก่อนอัปเกรดESLint10
- ไม่ได้deploy,แก้WordPressหรือย้ายฐานข้อมูล; เดิมไม่มี.gitจึงไม่มีcommit/diffให้รายงาน; index.htmlและAGENTS.mdเดิมยังคงอยู่

## ทำซ้ำ

`npm run build` → `npm run start` → terminalอื่น `npm run test:e2e`; quality `npm run lint`, `npm run typecheck`, `npm run test`. ขั้นตอนoutage/environmentอยู่README

Phase1 ผ่าน acceptance ฝั่งlocalและautomatedQAตามรายการข้างต้น Production readiness ด้านข้อมูล/สิทธิ์/โดเมนยังมีข้อที่ต้องรับรอง ไม่ถือว่าการผ่านbuildคืออนุญาตเผยแพร่
## ผลทดสอบ Visual refresh

ตามคำขอปรับความสวยงาม: เปลี่ยน hero เป็นพื้นขาว headline navy/gold ภาพจริงในกรอบ landscape และ caption แยก; quick-access panel, card hierarchy, typography, hover/focus และ mobile spacing. ไม่แก้ข้อมูลหรือ adapters

- `npm run build`, `npm run lint`, `npm run typecheck` ผ่าน
- Playwright ผ่าน10/10 รอบนี้15.8วินาที ครอบคลุม320/375/768/1024/1440px, keyboard dialog, filters, console และ axe desktop/mobile
- ใช้ Playwright เพราะ IAB ในเซสชันนี้รายงาน unavailable ตามบันทึกเดิม
- ตรวจด้วย view_image ทั้ง refresh concept, ภาพ1440×950,375×950 และ full-page1440 ภาพล่าสุดแทนที่ไฟล์ screenshot เดิม
- เทียบ copy เดิม,สีwhite/navy/gold,ลำดับheadline/CTA,กรอบภาพ/caption,cardspacing/อ่านไทย และmobilestacking ไม่พบปัญหาoverflowในจุดที่ทดสอบ
- Intentional deviations จากภาพconcept: ใช้ตราและภาพบัณฑิตจริงแทนplaceholder,คงutility/nav/supportingcopy/sectionorderเดิม,captionแยกเพื่อไม่บังภาพ; ไม่มีข้อมูลหรือclaimที่โมเดลเติม
- ตัวเลขperformanceและoutage screenshot ด้านบนเป็นผลรอบก่อน ไม่ได้วัดCore Web Vitalsใหม่ในการปรับภาพครั้งนี้
- ไม่มีการdeployproduction

ปรับล่าสุด: นำระบบรายงานความสะอาดออกจากหน้าเว็บ เหลือ SMART5บริการ ตรวจ production HTML แล้วไม่พบ Cleanliness Report และมี service cards5รายการ; Build/Lint/Typecheck ผ่าน ปรับ expected count ใน browser tests ให้ตรง โดยไม่ได้รัน Playwright ซ้ำสำหรับการลบรายการครั้งนี้

## Phase2 Smart News Center — ผลตรวจล่าสุด

เพิ่ม `/news` และเชื่อม navigation/home/footer โดยคงข่าวจากWordPressและบริการSMART5รายการ ไม่มีการdeploy. ใช้ productionserver `http://127.0.0.1:3000`; outageใช้dev3001ที่WORDPRESS_ENABLED=false

| ตรวจ | ผลจริง |
|---|---|
| Build | ผ่าน; `/news` dynamic server-rendered, homepageยังISR15นาที |
| Lint / Typecheck | ผ่าน |
| Unit/adapter | ผ่าน15/15 รวมquerybounds,Thai/Unicode,URLencoding,paginationwindow,search/category/pageheaders,unknowncounts,out-of-range vs403,taxonomyschema และtestsเดิม |
| Playwright Chromium | ผ่าน21/21 รอบนี้34.2วินาที (หน้าแรก10 + ศูนย์ข่าว11) |
| Responsive archive | ผ่าน320,375,768,1024,1440px ไม่มีhorizontaloverflowที่รายการและpagination |
| Search | ส่งคำไทยเข้าWordPressจริง resetpageและเก็บqเมื่อเลือกหมวด |
| Pagination | page2แสดงIDข่าวคนละชุดจากpage1,aria-currentถูก,reloadคงpage,previousกลับpage1 |
| Categories | แสดงtaxonomyจริง เลือกจัดซื้อจัดจ้างแล้วcardแสดงหมวดที่เลือก ล้างเงื่อนไขคืนall |
| Empty / out-of-range | คำค้นไม่พบแสดงempty; page9999แสดงout-of-rangeแยกกันและกลับหน้าแรกได้ |
| Rendered unavailable | ปิดintegration: หน้าแรก/วิจัยและ/newsแสดงสถานะตามจริง ไม่มีcardข่าวปลอม,มีปุ่มลองใหม่ |
| Accessibility | axeWCAG2/2.1/2.2AAไม่พบviolationsในarchive1440และ375 รวมtestsเดิมของdialog |
| Runtime / links | ไม่มีpageerror/consoleerrorในresponsivearchive5ขนาด; originalarticlelinksทุกcardตรวจhostscience.psru.ac.th |
| Metadata | previewnoindex; localview-all/headerเปิด/news; currentnavถูกต้อง; canonical/sitemapต้องรอdomainapproval |

Browser/IAB ในเซสชันนี้เคยคืนunavailable จึงใช้Playwrightตามfallbackเดิม ไม่ได้ควบคุมproductionwebsite. ไม่มีการส่งฟอร์มสมัครเรียนหรือล็อกอินไปยังระบบคณะ

### หลักฐานภาพและการเทียบแนวคิด

- [Concept](design/news-concept.png)
- [Desktop1440×1000](screenshots/news-1440.png) / [Fullpage](screenshots/news-1440-full.png)
- [Mobile375×1000](screenshots/news-375.png) / [Fullpage](screenshots/news-375-full.png)
- [Empty](screenshots/news-empty.png)
- [Unavailable](screenshots/news-outage.png)

อ่านconceptและscreenshotslatestด้วยview_imageแล้ว ตรวจ5ประเด็นหลัก: copy/หัวเรื่อง,white/navy/gold/blue,search/category hierarchy,cardimagecontain/typography/spacing,mobilewrapping/overflow. Header/footerและตราจริงคงจากระบบเดิม ไม่คัดลอกข้อมูลติดต่อหรือเมนูสมมติที่โมเดลเติมในconcept. รายการข่าว/วันที่/จำนวนเป็นAPIจริงจึงแตกต่างจากplaceholderภาพแนวคิดโดยตั้งใจ; categoryเรียงตามชื่อจากAPI; nativecopyไม่เพิ่มclaimsเหนือข้อมูล. ภาพแนวคิดเป็นcompositeหลายviewportจึงไม่อ้างpixel-perfectทั้งบอร์ด แต่ตรวจrender1440/375และresponsiveทั้งหมด. ไม่พบmaterialvisualissueในจุดที่ตรวจ

### ขอบเขตที่ยังไม่ทดสอบ/ข้อจำกัด

ยังไม่ทดสอบSafari/Firefox/มือถือจริง,manualscreenreaderครบflow,controlled-delayedbrowserสำหรับloadingfallback,หรือfieldCoreWebVitalsของ/news. CategoryAPIล้มเหลวแยกจากpostsทดสอบด้วยadaptermock; browseroutageปิดทั้งintegration. ไม่รบกวนให้WordPressล่มจริง. สิทธิ์ภาพ/ตรา,editorialapproval,trafficloadและโดเมนสำหรับproductionยังต้องรับรองตามINTEGRATION.md

สคริปต์ทำซ้ำ: `npm run build`, `npm run start`, `npm run test:e2e`; unit `npm run test`; outage `WORDPRESS_ENABLED=false npm run dev -- --port 3001` แล้ว `npm run test:outage` (รูปแบบตั้งenvตามshellดูREADME)

## Phase3 Curriculum Explorer — ผลตรวจล่าสุด

ตรวจ13ธันวาคม2569, productionlocalhost3000, Next16.5.1/React19/TypeScriptstrict/Chromiumตามเดิม ไม่มีdeploy. แก้ไฟล์ในapp/programs,features/programs,programadapter/config/evidence,home/nav/footer,sitemap,testsและdocs

| รายการ | ผลจริง |
|---|---|
| Build | ผ่าน; catalogueเป็นdynamicquerypage,รายละเอียด12routesเป็นSSG,unknownslug404 |
| Lint / Typecheck | ผ่าน |
| Unit/adapter | ผ่าน23/23 รวมcatalogueidentity,sourcepageguard,PDFURL/IDallowlist,review-required/missing-source,query/search/year/level,unavailable และtestsเดิม |
| Playwright | ผ่าน32/32 รอบ29.4วินาที (หน้าแรก10,ข่าว11,หลักสูตร11) |
| Responsive | catalogue+detailผ่าน320,375,768,1024,1440 ไม่มีhorizontaloverflowหรือpageerror/consoleerrorในflowที่ตรวจ |
| Search/level | ชื่อไทย/ปีหลักสูตร/ปริญญาโท/ล้างเงื่อนไข/reload/URLpreservationผ่าน; search2570พบรายการปีหลักสูตร ไม่ตีความว่าเปิดรับสมัคร |
| Detail | localcard→/programs/chemistry,overview/careersมีPDFpage,sourceviewer/PDF/admissionlinkถูกต้อง |
| Missing/review-required | สาธารณสุขศาสตร์แสดงความขัดแย้งและไม่แสดงคำสรุป/อาชีพ/PDFdownload; บัณฑิตศึกษาที่ไม่มีsourceแสดงunknown ไม่แต่งข้อมูล |
| 404 | unknownslugHTTP404พร้อมกลับcatalogue |
| Accessibility | axeWCAG2/2.1/2.2AAไม่พบviolationsบนcatalogue1440และdetail375ทั้งchemistry/public-health; mobilemenuเดิมยังผ่าน |
| Unavailable render | PROGRAMS_ENABLED=falseบนdev3002: catalogueและdetailแสดงสถานะข้อมูลใช้ไม่ได้/ลิงก์ต้นทาง ไม่มีcardปลอม |
| Preview metadata | noindexคงเดิม; canonical/sitemapเปิดเฉพาะdomainที่อนุมัติ ยังไม่อนุมัติproduction |

Sourceauditจริง: publicPDF10ไฟล์HTTP200+PDFsignature,อ่านปรัชญา/อาชีพและrenderหน้าอ้างอิงด้วยPyMuPDF; ตรวจภาพหน้าตัวอย่างchemistry/physics/home-economicsและปก/สารบัญpublic-healthด้วยview_image. สรุป9รายการมีเลขหน้า; ชื่อระดับปี12รายการเทียบofficialcatalogue. รายละเอียดไฟล์/หน้า/ข้อขัดแย้งอยู่INTEGRATION.md ไม่เก็บPDFทั้งฉบับในpublic

Admissionaudit: reg→reg2027→publicadmissionportal→ลิงก์สมัครเรียนที่ต้นทางแสดง; ปลายทางแจ้งต้องlogin ไม่มีsession จึงไม่เข้าถึงต่อ ไม่ส่งใบสมัคร/credentialและคงunknownavailability. ไม่เท่ากับรับรองรอบรับสมัครหรือcurrentteachingstatusครบแล้ว

### ภาพและfidelity

- [Concept](design/programs-concept.png)
- [Catalogue desktop](screenshots/programs-1440.png) / [Mobile](screenshots/programs-375.png)
- [Detail desktop](screenshots/program-detail-1440.png) / [Mobile](screenshots/program-detail-375.png)
- [Detail fullpage](screenshots/program-detail-1440-full.png)
- [Document review state](screenshots/program-document-review.png)
- [Unavailable](screenshots/programs-unavailable.png)

ใช้PlaywrightfallbackเพราะIABเซสชันนี้unavailableตามบันทึกก่อนหน้า. อ่านconceptและrenderล่าสุดด้วยview_image เทียบcopy,white/navy/goldpalette,Thaiheading/bodytypography,3/2/1cardlayout,detailsections/sidebar,image-freeacademiccompositionและmobilewrap. Intentionaldeviations: คงheader/footer/ตราจริงเดิมแทนภาพที่โมเดลเติม,ใช้เนื้อหาที่ตรวจแทนplaceholder,ไม่ใช้accordionmobileเพื่อให้อ่านsource/ข้อจำกัดได้ต่อเนื่อง,ไม่แสดงrelatedsectionว่าง. ไม่มีclaimใหม่ในabove-foldcopyและไม่พบmaterialvisualissueในจุดตรวจ ภาพconceptเป็นcompositeจึงไม่อ้างpixel-perfectทั้งบอร์ด

### ข้อจำกัดที่ยังค้าง

สถานะรับสมัคร/currentteachingต้องเจ้าของรับรอง; เอกสารu12ต้องแก้/ยืนยัน; เอกสารg1/g2ยังขาด; PDFหลายไฟล์มีชื่อก่อนส่งสป.อว.จึงต้องตรวจฉบับใช้จริง. ยังไม่ทดสอบSafari/Firefox/อุปกรณ์จริง/manualscreenreaderครบflow/controlled-delayedloadingหรือfieldCoreWebVitalsของprogramspages ไม่อ้างว่า32testsผ่านคือรับรองข้อมูลทางการครบ

ทำซ้ำ: qualityตามREADME; unavailableตั้งPROGRAMS_ENABLED=falseแล้วdev3002 และรัน `node tests/browser-programs-unavailable.mjs`. ไม่มีการdeployหรือเปลี่ยนliveระบบมหาวิทยาลัย,AGENTS.md/index.htmlเดิมคงอยู่

## Phase4 Research & Innovation — ผลตรวจล่าสุด

ตรวจ13ธันวาคม2569, productionlocalhost3000 และ dev3003เฉพาะทดสอบRESEARCH_ENABLED=false. แก้app/research,features/research,researchadapter/types/config,home/nav/footer/sitemap,testsและdocs. ใช้publicHTMLlistmetadataจากพอร์ทัลที่คณะอ้างอิง ไม่อ้างว่ามีAPIงานวิจัยที่รับรองแล้ว

| รายการ | ผลจริง |
|---|---|
| Build | ผ่าน; /research dynamicserver-rendered,หน้าเดิมและ12programdetailsยังbuildได้ |
| Lint / Typecheck | ผ่าน |
| Unit/adapter | ผ่าน31/31 รวมmetadataallowlist,privacyfields,div/SVGstreamfragmentsโดยไม่executeJS,hiddenrecords,URL/querybounds,empty/out-of-range,changed/loginmarkup,timeout/403/nonHTML/oversize/disabledและข่าวWPแยกอิสระ |
| Playwright | รอบสุดท้ายผ่าน42/42 ใน41.7วินาที (หน้าแรก10,ข่าว11,หลักสูตร11,วิจัย10) |
| Responsive | researchผ่าน320/375/768/1024/1440px ไม่มีhorizontaloverflowที่form/results/paginationหรือpageerror/consoleerrorในflowที่ตรวจ |
| Search/filter | ค้นไทยแดชบอร์ด+year2026+NATIONAL_PROCEEDINGได้ข้อมูลจริง; URLเก็บfilter/resetpage/reloadถูก; year2026+TCI1แสดงmetadataตามที่เลือก |
| Pagination | source-linksจริง,หน้า2เปลี่ยนIDรายการ,aria-current/reloadถูกต้อง ไม่เดาจำนวนหน้าทั้งหมด |
| Empty | คำค้นไม่พบแสดงemptyและล้างเงื่อนไขกลับผลลัพธ์ได้ ข่าววิจัยยังแยกหัวข้อชัดเจน |
| Unavailable | devปิดresearch: ไม่แสดงcardปลอม มีsourcefallback; ข่าววิจัยWPยังมีรายการอิสระ ผ่านbrowser-research-unavailable.mjs |
| Accessibility | axeWCAG2/2.1/2.2AAไม่พบviolationsบนresearch1440และ375 รวมtestsเดิมของเว็บ |
| Preview / entry links | noindexคงเดิม,homeCTA/header/quick/footerเชื่อม/research,detaillinksจำกัดpublicportalhost |
| Dependency audit | npm audit --omit=dev ไม่พบvulnerabilitiesในรอบที่ตรวจ |

รอบแรกมี41ผ่าน/1ล้มเหลวเพราะgetByLabel(exact)ของtestรวมoptiontextในwrappedlabel จึงแก้เฉพาะtestให้ใช้comboboxroleและaccessible nameตามที่AXsnapshotแสดง แล้วรันครบ42อีกครั้งผ่าน ไม่ได้ซ่อนfailureด้วยเพิ่มtimeoutหรือเปลี่ยนexpecteddata

### Source contract และภาพ

AuditGETจริง: publicroot/list/detail200,GETformq/year/index,paginationpage2,filteredqueryและverifiedemptyheading. Parserอ่านเฉพาะtitle/year/indexlabel/journal/publicURL ไม่คัดauthor/student/contact/proposalsหรือไฟล์detail ไม่executeupstreamJS. ทดสอบprivacyด้วยsyntheticfixtureที่แยกจากproduction ไม่มีsampledataในruntime

- [Concept](design/research-concept.png)
- [Desktop1440×1000](screenshots/research-1440.png) / [Fullpage](screenshots/research-1440-full.png)
- [Mobile375×1000](screenshots/research-375.png) / [Fullpage](screenshots/research-375-full.png)
- [Empty](screenshots/research-empty.png)
- [Unavailable + independent news](screenshots/research-unavailable.png)

Browser/IABเซสชันนี้unavailableตามบันทึกเดิมจึงใช้Playwright. ใช้view_imageอ่านconceptและscreenshotslatest เปรียบเทียบcopy,white/navy/gold/blue,Thai/Englishtypography,filterhierarchy,3/2/1cards,pagination/source/resourcesbandและmobilewrap. คงheader/footer/ตราจริงเดิมแทนplaceholderและheadernavyในconcept; actualpublicationmetadataแทนplaceholderโดยไม่เติมmetricsหรือclaims. Nativeabove-foldcopyตรงbrief/source มีintentionaldeviationsตามDESIGN.md ไม่พบmaterialvisualissueในจุดที่ตรวจ และไม่อ้างpixel-perfectcompositeหลายviewport

### ข้อจำกัด

ยังไม่มีpublicresearchAPIcontractที่มีเอกสารหรือformalreuse/loadapproval; HTMLadapterขึ้นกับmarkupและSSRstreamรูปแบบที่ตรวจ หากเปลี่ยนจะแสดงunavailableจนแก้contract. ปี/TCI/Q/journalแสดงตามsource ไม่ใช่รับรองอันดับหรือความถูกต้องbibliographicทุกfieldจากpublisherต้นฉบับ. Metricsรวมยังซ่อนทั้งหมด

ยังไม่ทดสอบSafari/Firefox/มือถือจริง,manualscreenreaderครบflow,controlled-delayedbrowserสำหรับloadingfallback,fieldCoreWebVitalsหรือทำให้พอร์ทัลล่มจริง. HTML/schema/outageทดสอบด้วยadapterfixturesและdisableflag; newsfailureฝั่งWordPressมีการทดสอบจากเฟสก่อน ไม่มีการอ่านrestrictedrecords/login/privateAPIหรือdeployproduction

ทำซ้ำ: build/startแล้วtest:e2e; unit test; unavailableตั้งRESEARCH_ENABLED=falseแล้วdev3003และรัน `node tests/browser-research-unavailable.mjs`. ข้อค้างข้อมูลหลักสูตร/สิทธิ์ภาพ/โดเมนในINTEGRATION.mdยังคงอยู่

## Phase5 — SCI SMART Integration (13 ธันวาคม 2569)

### หลักฐาน upstream และความปลอดภัย

อ่าน public endpoint จริงผ่าน Node fetch โดยไม่ใช้ credentials: portal root307ไปlogin (ไม่ตาม), publicTQF200 application/json ตอบdataว่างและpagination1/20/0/1ตรงสัญญาที่บันทึกในPHASE5.md. Web readerเปิดhostนี้ไม่ได้แต่HTTPSจากเครื่องทำงานได้. ไม่ดึงprivateAPIหรือเข้าสู่ระบบ ไม่มีการแก้ต้นทาง/ฐานข้อมูล/deploy

Adapterทดสอบ35/35ทั้งโปรเจกต์ รวมSMARTใหม่4ข้อ: validempty/fixedGET/credentialsomit/redirecterror/timeout/403/302/HTML/badJSON/unconfirmedordraftschema/sizeheader/oversizestream/disablednofetch/independentdirectory. ไม่ส่งfixtureไปต้นทาง ไม่รับfieldที่อ้างpublishedจนกว่าจะได้contractที่ตรวจแล้ว

Lintและtypecheckผ่าน; productionbuildรอบแรกexit0และแสดงroute `/services` ISR15m แต่มีnativeWindowslibuvข้อความ `UV_HANDLE_CLOSING` ระหว่างfinalize จึงตรวจbuildซ้ำแยกprocessก่อนส่งมอบ ผลรอบสุดท้ายบันทึกด้านล่าง

Browserรอบแรก48/49ผ่าน ข้อสุดท้ายtestselectorจับทั้งdesktop/mobilehiddennavจึงstrictmodeerror ไม่ใช่appfailure; แก้selectorเป็นdesktop-navและรันservicesใหม่ผ่าน7/7. รอบสุดท้ายทั้งชุดบันทึกด้านล่าง

การจำลอง `SMART_TQF_ENABLED=false`: ผ่าน ไม่มีเวลาcheckedAtปลอม ไม่มีรายการเอกสาร directory5บริการและportalCTAยังทำงาน. ครั้งแรกdevcoldcompileบนfilesystemนี้ช้าเกิน30sจึงtimeoutที่navigation; หลังwarmupรันผ่าน ภาพunavailableซ่อนเฉพาะNextdevindicatorไม่ใช่การซ่อนappcontent

### Fidelity ledger และภาพ

Conceptสร้างก่อนUIด้วยbuilt-inImageGenจากbriefในPHASE5.md: [services-concept.png](design/services-concept.png). ใช้Browser/IABก่อนจริง แต่ตอบ `Browser is not available: iab`; ใช้PlaywrightChromiumfallback productionสำหรับempty และdevflagสำหรับunavailable

ใช้view_imageตรวจconceptและlatestdesktop/mobile/unavailableในQApassเดียวกัน. Boardรวมdesktop/mobileไม่ใช่viewportเดียว จึงตรวจrenderจริง1440×1000และ375×1000 (fullpage) และautomatedwidth320/375/768/1024/1440 ไม่มีclaimpixel-perfectกับcompositecanvas

| จุดตรวจ | Concept → render / การตัดสินใจ |
|---|---|
| Copy/ลำดับ | breadcrumb, heading, portal, directory5แถว, TQFตรงbrief; above-foldcopydiffไม่พบข้อความเสริมที่ไม่ได้กำหนด |
| Palette | white/navy/gold/blueตรงtoken ไม่มีgradient/overlay |
| Typography | Thaiwrapไม่clip, heading32–44px, portal30–36px, row18–19px, body14–18px, source13px; เพิ่มcachecaveatตามข้อเท็จจริงที่ต้องสื่อ |
| Layout | desktopnavybandแนวนอน, openrows/dividers; mobileband+buttonstack, ไม่เปลี่ยนเป็นcardgrid |
| Icons | Monitor/FileText/CalendarDays/FlaskConical/ListChecksตรงmetaphor; reuseLucideArrowUpRightแทนexternal-squareในconcept |
| Identity/assets | คงตรา/globalheader/utility/footerจริง แทนtext-onlyheadergenerated; ไม่มีภาพมหาวิทยาลัยที่สร้างเอง |
| State/freshness | emptyกับunavailableแสดงคนละสถานการณ์, วันที่จริงแทนวันที่สมมติในconcept; unavailableไม่แสดงเวลาตรวจสำเร็จ |

Intentionaldeviationsทั้งหมดในDESIGN.md; ตรวจแล้วไม่พบmaterialvisualissueในจุดที่กล่าว ไม่อ้างการรับรองagency/WCAGครบทุกข้อ ภาพไม่ถูกใช้แทนHTMLinterface

- [Desktop](screenshots/services-1440.png)
- [Mobile](screenshots/services-375.png)
- [Unavailable](screenshots/services-unavailable.png)

### ข้อจำกัดก่อน production

Non-empty TQFยังไม่พร้อมเผยแพร่จนเจ้าของยืนยันschema/publishedflag/URL/permissions/reuse/load ขณะนี้ตรวจได้emptycontractเท่านั้น. ชื่อmoduleเป็นdirectoryตามrequirement ไม่ใช่healthcheck/deeplinkที่ยืนยันแล้ว. ไม่มีpagination/searchเอกสารที่ไม่มีข้อมูลรองรับ ไม่มีSSO/replicatedpassword/privateworkflow/metrics. loadingfallbackมีโค้ดแต่ยังไม่วัดdelayedloadingด้วยbrowserควบคุมเฉพาะ; timeoutfailureทดสอบที่adapter

ยังไม่ทดสอบSafari/Firefox/realdevice/manualscreenreaderครบflowหรือfieldCoreWebVitals. ข้อค้างข้อมูล/ภาพ/โดเมนจากเฟสก่อนยังคงอยู่. README/ROADMAP/INTEGRATION/PHASE5บันทึกขั้นตอนทำซ้ำและสิ่งที่ต้องรับรอง ไม่มีGitrepositoryและไม่มีcommit

Buildซ้ำแบบแยกprocess: ผ่านexit0ครบ22staticpages ไม่มีnativeassertionซ้ำ แสดง `/services` ISR15นาทีและroutesเดิมครบ ไม่ต้องแก้โค้ดแอปเพื่อหลบwarning. ใช้buildรอบนี้เปิดproductionpreview3000สำหรับbrowserverificationสุดท้าย

Playwrightรอบสุดท้าย **49/49ผ่าน (53.6s)** รวม7ข้อservicesและ42ข้อเดิม. ระหว่างตรวจซ้ำพบresearchpaginationtestเดิมอ่านIDจากloadingskeletonที่ใช้classเดียวกับcardก่อนstreamเสร็จ แก้เฉพาะtestให้รอ `[data-research-id]` แล้วจึงเทียบIDจริง ไม่เปลี่ยนแอปหรือทำให้assertionอ่อนลง. ผ่านresponsive5width, Thaiwrap/nooverflow, keyboardtab/mobilemenuentry/active-nav, previewnoindex, originalportalURLs และaxeWCAG2/2.1/2.2AA0violationsในหน้าที่ตรวจ1440/375

Unavailablecaptureรอบสุดท้ายผ่านหลังwarmdevและเพิ่มnavigationtimeout120sเฉพาะสคริปต์เพื่อรองรับcoldcompileWindows ไม่เพิ่มtimeoutฝั่งupstreamแอป. ภาพlatestdesktop/mobileproductionและdevunavailableตรวจด้วยview_imageซ้ำเทียบconceptแล้ว ไม่มีdevindicatorบังเนื้อหา. `npm audit --omit=dev`:0vulnerabilities ไม่มีdependenciesใหม่ในPhase5

Final lint/typecheckผ่านexit0หลังเพิ่มtestsทั้งหมด. ล้างเฉพาะไฟล์test-results/.last-run.jsonที่ตรวจรายการแล้วผ่านpatch; ไม่ลบโฟลเดอร์แบบrecursiveหลังเครื่องมือปฏิเสธคำสั่งcleanupแบบรวม. AGENTS.md11790bytesและindex.html19527bytesคงเดิม Previewproductionยังรันlocalhost3000; devoutage3004หยุดแล้ว ไม่มีproductiondeploy

## Homepage color refresh — 14 ธันวาคม 2569

ขอบเขตไฟล์: `src/app/home-refresh.css` (แทน visual layer เดิม), `src/app/page.tsx` (scope .home-page), `src/components/home/news-center.tsx` และ `src/features/news/archive.tsx` (ข้อความอ้างอิง CMS เป็นเว็บไซต์คณะ), `tests/e2e/readiness.spec.ts` (รอstreamingก่อนตรวจSEO), README และ DESIGN/INTEGRATION/ROADMAP/QA. ไม่เปลี่ยนdependency/env/adapter/backend/liveWordPress และไม่มีdeploy. โฟลเดอร์ไม่มี.git จึงไม่มีcommit/diffจากGit

ผลรันจริง:
- `npm run lint`: exit0; `npm run typecheck`: exit0
- `npm run build`: exit0, สร้าง22pages; ตรวจด้วยproductionpreview http://127.0.0.1:3005 (เซิร์ฟเวอร์devเดิม3000ยังอยู่)
- `npm run test`:46/46ผ่าน รวมmock API timeout/outage/empty/schema/URL/security
- HomepagePlaywrightบนdev:10/10ผ่าน26.1s; responsive320/375/768/1024/1440, ไม่มีhorizontaloverflow/consoleerror/deadlink, Thaih1, menuTabtrap/Escape/focusreturn, filters/search/empty/showall, newsfilter, previewSEO/securityheadersและaxe
- FullPlaywrightบนproduction:50/51ผ่าน56.9s; อีก1ข้อSEOมีstrictlocatorจับloading h1และresolved h1พร้อมกันชั่วคราวระหว่างNextstreaming ไม่ใช่หัวข้อซ้ำถาวร แก้testให้รอmain[aria-busy=true]หายและassertจำนวนh1เป็น1ก่อนvisibility โดยไม่ลดassertionหรือแก้app แล้วรันreadiness.spec.tsซ้ำ **2/2ผ่าน2.8s**. ครบ51กรณีผ่านเมื่อรวมการรันแก้เฉพาะจุด ไม่อ้างว่าเป็น51/51ในการรันเดียวหลังแก้
- axeบนhomepage/menu/news/programs/research/servicesตามsuiteไม่มีviolationsในviewportที่ตรวจ ไม่ใช่การรับรองWCAGครบทุกข้อ
- ไม่รันbrowseroutageเพิ่มรอบนี้; outage/emptyที่adapterผ่านunit, browseremptysearchและpublicTQFemptyผ่านsuite. ยังไม่ได้วัดfieldCoreWebVitals, realdevice/Safari/Firefox/manualscreenreaderในรอบนี้

Browser/IABไม่พร้อมใช้งาน: cua.createBrowserTabรายงาน “Browser is not available: iab” จึงใช้PlaywrightChromiumheadlessตามfallback. ถ่ายproductionscreenshotsจริงไม่มีdevindicator: [1440x950](screenshots/home-color-1440.png), [desktopfull](screenshots/home-color-1440-full.png), [375x950](screenshots/home-color-375.png), [mobilefull](screenshots/home-color-375-full.png), [conceptnative862x1825](screenshots/home-color-concept-size.png). ขนาดต้นแบบตรวจด้วยsharpmetadata862x1825; ตรวจnativeviewportนี้ด้วยโดยใช้responsiveheaderตามจริง

เทียบต้นแบบ `design/homepage-color-concept.png` และlatestproductionrenderด้วยview_imageในQAรอบเดียวกัน ตรวจอย่างน้อย6จุด:

| จุด | หลักฐานและผลแก้ |
|---|---|
| สี | Heroทอง/navy, ทางลัด6สี, หลักสูตรฟ้า, วิจัยtealตรงtoken; ไม่มีgradientหรือoverlayจากโมเดล |
| ตัวอักษร | Thaiheadlineสามบรรทัด, scale/weight/lineheightชัดเจน; heading/body/controlอ่านได้และwrapตามviewport |
| ภาพ | ภาพคณะจริงไม่ใช้คน/ตราสร้าง; ปรับaspectจาก1.42เป็น1.65ให้desktopไม่สูงเกิน และคงcaptionnavy; รูปโหลดสำเร็จ |
| Layout/ระยะ | 1280container, open-news, ขอบซ้ายสีของหลักสูตร, SMARTสองคอลัมน์เป็นรายการ ไม่ใช้กรอบการ์ดซ้ำทุกส่วน |
| Copy | เหนือfoldคงutility/header/hero/supporting/CTA/caption/quicklinksเดิมทั้งหมด ไม่มีข้อความหรือสถิติโฆษณาใหม่ เปลี่ยนเฉพาะsourceท้ายข่าวให้เรียกเว็บไซต์คณะ |
| Mobile/interaction | heroเรียงลง ทางลัด3คอลัมน์ SMARTหนึ่งคอลัมน์, 320–1440ไม่มีoverflow, menu/Tab/Escape/filter/search/navigationผ่าน |

Intentionaldeviationsที่เหลือในDESIGN.md: ข้อมูล รูป ตรา และcontactจริงแทนสิ่งสมมติจากconcept, ไม่มีรูปวิจัยใหม่ที่ไม่ยืนยัน, รายการบริการ/หลักสูตรตามข้อมูลเดิม, responsiveheaderเมนูย่อที่862px, เพิ่มพื้นที่ตามความยาวข่าวจริงและคงคำอธิบายแหล่งข้อมูล ไม่มีmaterialvisualmismatchที่ยังแก้ได้ค้างในจุดที่ตรวจ; ตรวจimplementationเทียบdesignreferenceอย่างซื่อตรงตามขอบเขตและdeviationsข้างต้น ไม่อ้างpixel-perfect/การรับรองagencyหรือการอนุมัติdesignจากผู้ใช้

แผนต่อไป: ผู้ใช้ระบุจะเลิกWordPress แต่ยังไม่ระบุระบบแทน ต้องกำหนดCMS/API/workflow/media/redirectsแล้วจึงย้ายadapterและข้อมูล ข่าวรอบนี้ยังอ่านWordPressเดิมโดยชัดเจนตามINTEGRATION.md

## บุคลากรและ Motion — ผลส่งมอบ 14 ธันวาคม 2569

คืนเมนูบุคลากรที่ขาดในเว็บใหม่ผ่านnavigationdesktop/mobile/utility/footerไป `/personnel`; quicklinkบริการบุคลากรยังไป/services. หน้าใหม่ใช้servercomponents/GETsearchparams, เลือก4หมวดหรือทุกหมวด, ค้นหาชื่อ/ตำแหน่ง/สาขา/อีเมล, สถานะไม่พบข้อมูล, วันที่ดึงและsourcelinks. เพิ่ม/personnelในsitemapที่ยังnoindexpreviewตามconfigเดิม

ดึงข้อมูลจากofficialHTML4หน้าเป็นsnapshot local: executive9/chairs17/academic97/support24รวม147รายการ มีบุคคลซ้ำข้ามหมวดได้; รูปจริง144URLดาวน์โหลดสำเร็จทั้งหมดเก็บWebPรวม1.49MB. ไม่เดาข้อมูลอีเมลที่ว่าง ไม่ยืนยันการจ้าง/ตำแหน่งล่าสุดเกินข้อมูลsource. รายการ/รูปของหน้านี้แสดงได้โดยไม่เรียกWordPressตอนruntime มีimportscriptแบบmanualและtypedvalidation. รายละเอียดschema/limits/updatecontractและsourceอยู่INTEGRATION.md

ไฟล์หลักที่เพิ่ม: `src/app/personnel/page.tsx`, `personnel.css`, `src/config/personnel.verified.json`, `src/lib/integrations/personnel.ts`, `personnel-source.ts`, `scripts/import-personnel.ts`, `public/images/personnel/*.webp`, `src/components/ui/motion-effects.tsx`; แก้sharednavigation/layout/footer/sitemap/types,package.json+lockfileและเอกสาร เพิ่มtests/personnel.test.ts, tests/e2e/personnel.spec.ts, motion.spec.ts และขยายreadinessให้ตรวจrouteใหม่

Motion15.0.2: useAnimateจากmotion/react-mini, viewportrevealและhover จากmotion. clientislandเดียว, ไม่ซ่อนserverHTML, ไม่มีวนซ้ำ/parallaxหรือscrollhijack, ตรวจreducedmotionตั้งแต่เริ่มและเมื่อสลับระหว่างใช้, cleanupเมื่อpathname/queryเปลี่ยน รองรับผลstream/filterโดยไม่แปลงหน้าข้อมูลเป็นclientทั้งหมด. CSSreducedmotionเดิมยังทำงานร่วมกัน

ผลตรวจจริง:
- `npm run lint` ผ่านexit0รอบสุดท้าย
- `npm run typecheck` ผ่านexit0 หลังแก้TypeScriptเรื่องtypepredicateและrefreadonlyระหว่างพัฒนา
- `npm run build` ผ่านexit0 มี23generatedpagesและ/personnelเป็นdynamicroute
- `npm run test` **49/49ผ่าน** รวมextractorไม่อ่านnav/script,ปฏิเสธโครงสร้างหาย/IDซ้ำ,localportraitครบ,empty/outage/securityของadapterเดิม
- ก่อนMotion FullPlaywright **59/59ผ่าน56.3s**
- หลังMotion ProductionPlaywright **62/62ผ่าน1.3m** บนhttp://127.0.0.1:3005: responsive320/375/768/1024/1440ทุกหน้าตามsuite, menu/focus/Escape, search/filter/empty/pagination, source/SEO/security, axeในหน้าที่ตรวจ. ตรวจ1180pxเพิ่มเติมไม่overflowหลังเพิ่มเมนู
- Motiontestsตรวจcomputedhovertransformและคืน0, ดักElement.animateของprogramcardเพื่อยืนยันviewportrevealเรียกWebAnimationsจริงและหยุดเมื่อจบ, สลับReducedMotionระหว่างhoverแล้วtransformคืนnone, reducedmodeไม่มีrunninganimations, JavaScriptdisabledยังอ่านheroและค้นหาบุคลากรด้วยGETได้
- หน้าpersonnelไม่มีpageerrorในการcapture4หมวด. รูปlocalทุกไฟล์ตรวจว่ามีอยู่; screenshotdesktopรอบแรกถ่ายก่อนlazyimageโหลดจึงถ่ายใหม่หลังเลื่อนโหลด/decodeรูปทั้ง9รูปเพื่อไม่ส่งภาพplaceholderเป็นผลสุดท้าย
- npm install motionตรวจdependencytree410packagesรายงาน0vulnerabilities ณเวลาติดตั้ง ไม่เพิ่มcredentials/envใหม่ ไม่แก้liveWordPressหรือdeploy

ตรวจด้วยPlaywrightChromiumfallbackต่อจากIABที่ไม่พร้อมในงานนี้ ภาพproductionล่าสุดและview_imageตรวจชื่อ/ตำแหน่ง/อีเมล,portraitไม่crop,Thaiwrap/spacing,สี/ปุ่ม/activeบุคลากร,desktop/mobileและหน้าแรกที่คงองค์ประกอบเดิมแล้ว: [personnel desktop](screenshots/personnel-1440.png), [personnel full](screenshots/personnel-1440-full.png), [mobile](screenshots/personnel-375.png), [mobile card](screenshots/personnel-375-card.png), [homepage with Motion](screenshots/home-motion-1440.png). ภาพนิ่งจับด้วยreducedmotionเพื่อไม่ติดเฟรมกลางการเคลื่อน; ยืนยันการเคลื่อนไหวจริงแยกด้วยbrowsertests

ใช้designsystemเดิมต่อยอดหน้าข้อมูลและตกแต่งmotionตามคำขอ ไม่สร้างรูปบุคคล/ตราใหม่ ไม่มีvisualissueค้างในจุดที่ตรวจ. ยังไม่ทดสอบSafari/Firefox/realdevice/manualscreenreaderหรือวัดfieldCoreWebVitals; ไม่อ้างWCAG/performancecertification. เจ้าของข้อมูลต้องดูแลความสดใหม่และworkflowCMSในอนาคตต่อไป มีsourceURL/checkedAtในsnapshotพร้อมใช้ย้ายระบบ ไม่มีGitจึงไม่มีcommit

## Facebook timeline — 14 ธันวาคม 2569

เพิ่มFacebookSection/TimelineหลังSMARTก่อนadmission พร้อมURLbuilderที่จำกัดofficialpageและ180–500px,serverflag FACEBOOK_EMBED_ENABLED,iframelazy/ResizeObserver,timeoutแบบconditional,retry/fallback/noscriptและCSPเฉพาะpluginpath. ใช้designsystemเดิมพื้นฟ้า/navy/ทอง,2คอลัมน์desktopและเรียงลงmobile,ไม่สร้างโพสต์หรือภาพจำลอง. เปลี่ยนfooterFacebookให้ไปcanonicalเพจที่ตรวจผ่านpluginแล้ว และเก็บutilitybarที่ผู้ใช้ปรับไว้ระหว่างงาน ไม่คืนลิงก์ที่ถูกนำออก; ลบเฉพาะunusedLinkimport

ไฟล์หลัก: src/components/home/facebook-section.tsx,facebook-timeline.tsx; src/features/facebook/embed.ts; config/site.ts; app/page.tsx; home-refresh.css; footer.tsx; next.config.ts; .env.example; README/INTEGRATION/ROADMAP/QA. เพิ่มtests/facebook.test.tsและtests/e2e/facebook.spec.ts ปรับhome.spec.tsให้ใช้labelednetworkfixtureสำหรับthirdpartyแยกจากการตรวจเพจจริง

ผลจริง:
- lint/typecheck/buildผ่านexit0, buildยังมี23pages/routesเดิมครบ
- unit51/51ผ่าน รวมURLfixedcanonical,widthbounds,noaccess-token
- ProductionPlaywright71/71ผ่าน1.1m บน127.0.0.1:3005 รวม9ข้อFacebookและ62ข้อเดิม
- Facebooktests: viewport320/375/768/1024/1440ไม่มีoverflow/widthตามcontract, blockednetworkยังเปิดเพจและretryส่งrequestใหม่, pendingiframeเกิน15sด้วยcontrolledclockแสดงconditionalfallbackโดยไม่อ้างโพสต์โหลดสำเร็จ, noJSยังมีdirectlink, narrowCSP/connect-srcคงเดิมและaxeparentsectionไม่มีviolationsในขอบเขตที่ตรวจ
- Liveverificationแยกจากfixture: เปิดofficialpluginได้HTTP200และเห็นชื่อคณะกับโพสต์สาธารณะจริงในbrowserทั้งdesktop1440และmobile375 (iframe335px). ตรวจเฉพาะข้อความ/ภาพที่pluginแสดง ไม่ดึงไปทำsnapshotหรือบทความของเรา. screenshotsจริงproductionไม่มีfixture/devindicator: screenshots/facebook-1440.png และfacebook-375.png ใช้view_imageตรวจแล้วเห็นtimeline/sourcepostและไม่มีhorizontaloverflow
- Screenshotmobileรอบแรกถ่ายก่อนiframeใหม่โหลดหลังresize จึงถ่ายใหม่โดยรอชื่อเพจจริงในframeที่remountก่อนส่งมอบ ภาพ/coverที่Metaยังโหลดเป็นgrayอาจปรากฏชั่วคราว เป็นทรัพยากรthirdpartyและไม่อ้างว่ารูปทุกโพสต์โหลดครบในรอบcapture
- MetaiframeมีunloadPermissionsPolicy/logging404diagnosticเป็นครั้งคราวตามINTEGRATION.md ไม่ผ่อนsecurityเพื่อซ่อนwarning. Parentไม่สามารถยืนยันcross-originpayloadผ่านonLoadได้ จึงมีfallbacklinkเสมอ ผลregressionfixtureไม่ถูกนำไปอ้างว่าเป็นliveFacebookAPItest
- ยังไม่ทดสอบflagfalseด้วยbrowserแยกbuildในรอบนี้; ไม่วัดfieldCWV/realdevice/Safari/Firefox/manualscreenreaderหรือรับรองaccessibilityของFacebookเอง

ข้อจำกัดที่แจ้งชัด: งานนี้เป็นofficialPagePlugin timeline ไม่ใช่nativepostcardsหรือการนำเข้าข้อความ/รูปในCMS. GraphAPIและสิทธิ์Pageยังไม่มีcredentialที่ยืนยัน ถ้าต้องการnativecardsให้กำหนดPageID/token/permissionsผ่านserverenvที่ปลอดภัยต่อไปตามINTEGRATION.md ไม่ต้องใช้tokenสำหรับtimelineปัจจุบัน ไม่มีdeployหรือแก้FacebookPage/WordPress

## Native Facebook cards, students, album และ About navigation — 14 ธันวาคม 2569

ส่วนนี้แทนผล iframe timeline รุ่นก่อน: หน้าแรกใช้ 5 preview โพสต์ Facebook จริงพร้อมรูป local, ไม่มี iframe และไม่แทนด้วยข่าวเว็บไซต์เมื่อปิด integration ภาพนักศึกษาจาก public/images/faculties-showcase.webp เป็นไฟล์ต้นฉบับที่ผู้ใช้ระบุ อัลบั้ม a.1362321582594163 ใช้ 8 ภาพที่เข้าถึงสาธารณะได้ พร้อมลิงก์ภาพต้นทาง ไม่ใช่การนำออกครบทั้งอัลบั้ม ทั้งโพสต์และภาพเป็น manual snapshot; ยังไม่ได้เชื่อม Graph API เพื่ออัปเดตอัตโนมัติ

ตรวจจริงบน production preview: responsive 320/375/768/1024/1440, ภาพโหลดจริงและคงสัดส่วน, ไม่มี horizontal overflow, carousel previous/next/thumbnail/keyboard/touch, play/pause/hover และ reduced motion, no-JavaScript content, ไม่มี Facebook network requests จากการ์ด, CSP และ axe ในขอบเขต section ผ่าน ชุดก่อนเพิ่ม About ผ่าน 80/80 browser tests

ภาพตรวจงาน: screenshots/facebook-reference-size.png, facebook-cards-section.png, facebook-students-375.png, album-1440-section.png, album-375.png เปรียบเทียบกับภาพอ้างอิงแล้วใช้กริด 4 คอลัมน์ รูปข่าวอยู่บน หัวข้ออยู่ล่าง ขอบโค้งและปุ่มเปิดแหล่งที่มา; ไม่แสดงหมวด/วัน/จำนวนรูปที่ไม่มีข้อมูลยืนยัน ภาพนักศึกษาอยู่ข้าง CTA สมัครเรียน ไม่ตัดต่อใบหน้า

เพิ่มเมนู About ครบ 6 รายการและทดสอบเพิ่ม 9 ข้อ: ชื่อและปลายทางทางการ, viewport เพิ่ม 1180px, ArrowDown/Escape/outside click, focus containment ใน mobile dialog และ native disclosure เมื่อไม่มี JavaScript ผลรอบแรก 87/89 ผ่าน พบ 2 ข้อ axe ชี้ accessible name ของ brand เดิมไม่รวมชื่อมหาวิทยาลัยที่มองเห็น จึงแก้ aria-label ให้รวมข้อความที่มองเห็นครบ ก่อนทดสอบซ้ำ

lint, typecheck, unit 53/53 และ production build ผ่านก่อนตรวจ About; ไม่มีการ deploy หรือแก้ข้อมูล WordPress/Facebook ของจริง

ผลหลังแก้ brand aria-label: lint/typecheck/build ผ่านอีกครั้ง ทดสอบ production About + homepage ซ้ำผ่าน 19/19 (27.3s) รวมทุก 9 ข้อ About และ 10 ข้อ homepage; รอบ full suite ก่อนแก้ผ่าน 87/89 โดย 2 ข้อที่เคยล้มอยู่ในชุด About ซึ่งผ่านแล้วทั้งหมดในการรันทดสอบซ้ำ ไม่อ้างว่า full suite รอบหลังรันครบ 89 ข้อ ภาพ About production ใหม่ที่ screenshots/about-menu-1440.png และ about-menu-375.png ตรวจด้วย image viewer แล้ว

## Homepage categories — 14 ธันวาคม 2569
จัดหน้าแรกเป็นหมวดหลักสูตรและสมัครเรียน (รวมภาพนักศึกษาต้นฉบับ), ข่าวสารและกิจกรรม (ข่าวเว็บไซต์ ตามด้วย Facebook และอัลบั้มภาพต่อกัน), วิจัยและนวัตกรรม และบริการดิจิทัล ใช้หัวข้อหมวดที่อ่านตรงความหมาย พื้นฟ้าอ่อน/ขาว/เทาและเส้นแบ่งย่อยแทนการสลับสีเข้มหลายส่วน ไม่เปลี่ยนแหล่งข้อมูลหรือ endpoint

ไฟล์หลัก: src/app/page.tsx, home-categories.css, components/home/facebook-section.tsx, research-section.tsx, smart-section.tsx ย้าย StudentAdmission ออกจาก Facebook grid มาไว้ท้ายหลักสูตร และปรับการ์ดสุดท้ายที่เหลือเดี่ยวบน desktop เป็นแถวแนวนอนเพื่อลดช่องว่าง

รอบก่อนเก็บรายละเอียดการ์ดสุดท้าย: lint/typecheck/build ผ่าน; production Playwright ชุด home/Facebook/album/Motion ผ่าน 31/31 (44.6s), ครอบคลุม 320/375/768/1024/1440, no-JS, keyboard, reduced motion, การ์ดและรูปจริง, axe และปุ่ม/ตัวกรองเดิม ภาพ desktop/mobile ที่ docs/screenshots/categories-1440.png และ categories-375.png ตรวจด้วย view_image แล้ว ใช้ Playwright เนื่องจาก IAB ไม่พร้อมใช้งานใน session นี้

## Native menu pages — 14 ธันวาคม 2569
นำเข้า 13 หน้าและสร้างหน้ารวม gallery เพิ่ม รวม 14 ปลายทางใหม่ที่เปิดในเว็บนี้ เปลี่ยน 6 About links, ประวัติ/วิสัยทัศน์/footer gallery/public information/downloads/contact, accessibility contact และ error fallback เป็น local routes เพิ่มจุลสารและสื่อการเรียนรู้ใน footer พร้อม source mapping และ sitemap ภายใต้ publication flag เดิม

นำเข้าเอกสารจริง 45 ไฟล์ (3,105,613 bytes) และรูปจริง 23 ไฟล์ (2,213,524 bytes) โดยไฟล์นักศึกษาที่ผู้ใช้ให้ไม่ถูกเปลี่ยน ไม่มี import failure ใน snapshot ล่าสุด Runtime sanitize + Zod; มี unit tests สำหรับ URL mapping, script/event/embed removal และไฟล์ local จริง

รอบตรวจ native pages ครั้งแรก 8/10 browser tests ผ่าน พบ 1 ข้อเป็นสมมติฐานของ test ที่เลือกไฟล์แรกเป็น PDF แต่จริงเป็น DOCX จึงแก้ test ให้เลือก PDF โดยนามสกุล และ 1 ข้อ axe พบตารางข้อมูลสาธารณะเลื่อนแนวนอนได้แต่โฟกัสไม่ได้บนมือถือ จึงเพิ่ม tabindex ให้ตาราง ไม่มีการลดกฎ axe หรือข้ามการทดสอบ

ภาพที่ตรวจด้วย view_image แล้ว: faculty-vision-1440.png, faculty-structure-375.png และ categories-facebook-1440.png (การ์ดที่เหลือท้ายแถวเป็นแนวนอน ลดช่องว่างหลังย้ายนักศึกษาไปหมวดหลักสูตร) ภาพเพิ่มเติม: faculty-downloads-1440.png, faculty-gallery-375.png

ผลรอบสุดท้ายหลังแก้ทั้งหมด: npm run verify ผ่าน (lint ไม่มี error/warning, typecheck ผ่าน, unit 56/56, production build ผ่าน 37 generated pages); production Playwright full suite ผ่าน 99/99 ใน 3.0 นาทีบน 127.0.0.1:3005 รวม 10 ข้อ native faculty pages และ 9 ข้อ About navigation ข้อที่เคยล้มแก้และผ่านใน full run แล้ว ตรวจทุกปลายทาง native 14 หน้าได้ 200, unknown route ได้ 404, ไม่มีลิงก์/รูป/requests ไป legacy host ในหน้าที่ย้าย, ค้นหาเอกสาร/ล้าง/empty/PDF bytes local/no-JS ผ่าน, 5 widths ไม่มี document overflow, scoped axe desktop/mobile ผ่าน และฟีเจอร์ข่าว/หลักสูตร/บุคลากร/วิจัย/บริการ/Motion/album เดิมผ่าน

ถ่ายภาพ production ล่าสุดทับ categories-1440.png และ categories-375.png หลังโหลดรูปครบแล้ว เพิ่ม faculty-public-information-375.png หลังแก้ table focus และตรวจ native vision/download/gallery/structure screenshots จริงด้วย image viewer ไม่มีการ deploy หรือแก้เว็บต้นทาง ขั้นถัดไปหากเลิก WordPress ทั้งระบบคือย้าย editorial backend และบทความข่าวที่ยังอ่านผ่าน REST เดิม ตาม INTEGRATION.md

เก็บรายละเอียดสุดท้ายของตารางมือถือ: ปรับ CSS table-layout: fixed และสัดส่วนคอลัมน์ 42% เพื่อให้อ่านทั้ง 2 คอลัมน์โดยไม่เลื่อนข้าง วัดจริงที่ 320px: ตารางทั้ง 4 มี clientWidth/scrollWidth=288/288; ที่ 375px=335/335 ไม่มี document overflow ภาพล่าสุด faculty-public-information-320.png และ faculty-public-information-375.png ตรวจด้วย view_image แล้วข้อความไทยแสดงครบ ไม่ตัดคอลัมน์ หลังแก้ CSS นี้ lint/typecheck/build ผ่านอีกครั้ง และทดสอบ native faculty pages ซ้ำผ่าน 10/10 (35.4s) รวม axe, 5 widths, navigation, no-JS และเอกสาร local; full suite 99/99 เป็นผลก่อนเปลี่ยน CSS ตารางรอบนี้ ไม่มีการอ้างว่ารัน full suite ซ้ำหลัง CSS

## Committee directory layout — 14 ธันวาคม 2569
แทนการเว้นวรรคใน HTML เดิมด้วยตาราง semantic แยกคณะกรรมการประจำคณะและคณะกรรมการบริหารคณะ มีหัวคอลัมน์ชื่อ–นามสกุล/ตำแหน่ง, scope col/row, เส้นแบ่งและแถวสลับสีอ่อน คง 17+22 รายการ รวม 39 รายการตามลำดับและการสะกดต้นฉบับ ตัดเฉพาะคำเชื่อม “เป็น” ออกจากคอลัมน์ตำแหน่ง ไม่แก้สะกดชื่อหรือตำแหน่งใน snapshot ถ้า parse โครงสร้างไม่ได้แสดงเนื้อหาเดิมครบแทนการตกหล่น
ไฟล์: src/features/faculty/committees.ts, src/components/faculty/committee-directory.tsx, app/(faculty)/[...slug]/page.tsx และ faculty.css มี targeted unit tests 5/5 ผ่าน (รวม 2 ข้อใหม่: ทุกชื่อ/ลำดับ/ตำแหน่งและ fallback) ภาพตรวจ dev ที่ committee-1440.png และ committee-375.png เห็นคอลัมน์ตรงกันและมือถือห่อข้อความได้เป็นธรรมชาติ
Lint รอบนี้ไม่มี error แต่มี 1 warning timestampFormat ไม่ได้ใช้ใน src/features/news/archive.tsx ซึ่งเป็นไฟล์นอกงานนี้ จึงรักษาการแก้ไขของผู้ใช้ไว้
ผลยืนยัน production: typecheck/build ผ่าน (37 pages), targeted unit 5/5 และ Playwright native faculty pages ผ่าน 11/11 (1.1m) รวมคณะกรรมการทั้ง 2 ชุด จำนวนแถว 17/22, ตำแหน่งคอลัมน์ตรงกันทุกแถวที่ 320/375/768/1024/1440, ไม่มี overflow, axe desktop/mobile และ no-JavaScript คณะกรรมการครบ 39 รายการ ถ่ายภาพ production ล่าสุดทับ committee-1440.png และ committee-375.png แล้ว ตรวจด้วย image viewer เห็นหัวตาราง/เส้นแบ่งและการห่อชื่อไทยครบ ไม่มีการเปลี่ยนข้อมูล snapshot หรือ deploy

## YouTube autoplay — 14 ธันวาคม 2569
เพิ่ม FacultyVideo ในหมวดหลักสูตรก่อน StudentAdmission: iframe fixed ID x_nQ08CUACU, youtube-nocookie.com, autoplay/mute/playsinline/controls, lazy loading, accessible title และลิงก์ YouTube fallback ตรวจชื่อและช่องด้วย oEmbed HTTP200 ตาม INTEGRATION.md ไม่มี API key และไม่ดาวน์โหลดวิดีโอ

Live verification แยกจาก mock: เปิด dev และ production preview ด้วย Chromium จริง ไม่มี network fixture พบ HTML video paused=false, muted=true, readyState=4, currentTime เพิ่มถึง 6.497554s ยืนยันเล่นอัตโนมัติแบบปิดเสียงใน environment ที่ตรวจ ไม่รับประกัน browser/network ทุกชนิด Screenshot จริง production: youtube-1440.png และ youtube-375.png (view_image แล้ว เห็นวิดีโอจริงและ controls บนมือถือ)

พบและแก้กรอบ iframe บนจอเล็กที่ถูก clip เพราะ intrinsic grid size: ใช้ minmax(0,1fr) และ min-width:0 วัด production จริงที่ 320px กรอบ 286×200 อยู่ใน panel 288px; 375px กรอบ333×200 อยู่ใน panel335px; 768px468×263.25; 1024px638.67×359.25; 1440px852×479.25 ไม่มี document overflow เพิ่ม assertion ใน home responsive tests ว่ากรอบไม่ถูกตัดและสูงไม่น้อยกว่า200px

CSP อนุญาตเฉพาะ youtube-nocookie.com/embed/x_nQ08CUACU และ Permissions-Policy autoplay เฉพาะ host นั้น ไม่เพิ่ม parent script/connect/img allowlist ชุด UI tests ใช้ tests/e2e/fixtures.ts สำหรับ iframe network ที่ระบุชื่อชัดเจน เพื่อไม่ให้บริการภายนอกทำให้ parent UI/axe tests แปรปรวน ไม่ใช้ fixture นี้อ้างว่าเล่นจริง; ผลเล่นจริงอยู่ข้างต้น Browser contexts ที่สร้างเองใน no-JS tests ไม่ใช่ผลยืนยัน autoplay

lint ไม่มี error (ยังมี warning timestampFormat ไม่ใช้ใน archive.tsx นอกงานนี้), targeted ESLint ไฟล์วิดีโอ/fixture/home/Facebook tests ผ่านไม่มี output; typecheck และ production build ผ่านหลังแก้กรอบมือถือ เก็บการเปลี่ยนของผู้ใช้ที่ลบข้อความ small ในวิดีโอและ source-note ของ Facebook ไว้ ไม่คืนข้อความเหล่านั้น

ผล browser รอบสมบูรณ์หลังเพิ่มวิดีโอ: 95/100 ผ่าน (3.0m); 5 ข้อที่ล้มทั้งหมดเป็น assertion source-note Facebook ที่ผู้ใช้ได้นำออกไปแล้ว ไม่ใช่ playback/CSP จึงปรับเฉพาะ expectation ที่ล้าสมัยและคงการลบข้อความใน UI ไว้ ทดสอบ Facebook ซ้ำ 8/8 ผ่าน (รวม 5 ข้อ responsive ที่เคยล้ม) ชุด home ผ่านทุกข้อ รวม iframe bounds 5 widths และ axe; source/data validation ของ Facebook ยังอยู่ใน unit tests เดิม ไม่อ้างว่า full suite หลังแก้ test expectation รันซ้ำครบ 100 ข้อ

## cPanel source package — 14 ธันวาคม 2569
ผู้ใช้เปิด Application Manager/Register form ของ cPanel และยืนยันว่าไม่มี Terminal/SSH จัดเตรียม startup app.js สำหรับ Passenger โดยไม่เปลี่ยน npm start ปกติ ตรวจ Node >=22.13 และ .next/BUILD_ID ก่อน start, production-only, localhost listen และส่งต่อ Next request handler ไม่มีการแก้ public_html/WordPress/บัญชีโฮสต์หรือกด Deploy
เพิ่ม scripts/package-cpanel.py แบบ source allowlist สร้าง ZIP ชั้นแรก sci-psru-v2 รวม source/public/lockfile/docs/CPANEL.md ไม่มี .env.local/.next/node_modules/.git/artifacts (มีเพียง .env.example) ตรวจ ZIP integrity/manifest และออก SHA256 ใช้ source build บน Linux ไม่อ้างว่า Windows dependencies/build ใช้บน cPanel ได้
ทดสอบจริง local Node24.19: prettier/targeted ESLint app.js ผ่านไม่มี output error, node --check ผ่าน; เริ่ม app.js port3010 และขอ /, /about/board, /downloads, /images/faculty-logo.png ได้ HTTP200 พร้อม CSP ทุก path แล้วหยุดเฉพาะ session ทดสอบ ผู้ใช้ยังต้องให้ IT ตรวจ Node version ที่ Passenger ใช้จริง, สร้างโดเมนทดสอบ HTTPS, npm ci --include=dev, ตั้ง env และ npm run build ก่อนลงทะเบียน ยังไม่ทดสอบ Linux/Passenger จริงหรืออนุมัติสลับโดเมน

ปรับคู่มือ cPanel ตามข้อมูลใหม่: ผู้ใช้ยืนยัน ETMS เป็น Node อยู่แล้ว ยังไม่ยืนยันเวอร์ชัน Passenger ตรวจเอกสาร cPanel138 พบ Meridian Web Apps/AI App Hosting รองรับ build/deploy ZIP ผ่าน UI หากโฮสต์เปิด feature จึงแก้ข้อความเดิมที่สรุปว่าต้องให้ IT ทำ build เสมอเมื่อไม่มี Terminal ให้เป็นเงื่อนไขว่าไม่มี UI build ด้วย ไม่เปลี่ยน Node ของ ETMS หรือสั่ง deploy ใด ๆ

## เตรียมสลับ frontend โดยเก็บ WordPress — 14 ธันวาคม 2569
npm run verify ผ่าน lint (0 errors, 2 warnings รวมสำเนา artifacts เรื่อง timestampFormat ไม่ได้ใช้), typecheck, unit 58/58 และ production build แก้ metadata message ของ Facebook cached snapshot ให้ชัดว่าเป็นสำเนาตาม contract โดยไม่แก้หน้าตาการ์ด สร้าง Meridian source ZIP ด้วย --web-apps ตรวจ integrity และคัด secrets/build ออกแล้ว เริ่ม deploy ทดสอบ v2 ผ่าน UI Node22/npm/production และ SITE_INDEXABLE=false ยังไม่สลับโดเมนหลัก ผลโฮสต์ต้องตรวจต่อจาก deployment logs

ผลโฮสต์จริง: Meridian แสดง Node.js Running หลัง build สำเร็จ ตรวจ HTTP ด้วย curl --resolve v2.science.psru.ac.th:80:58.64.45.45 ได้200ครบ7paths(home/news/programs/board/downloads/logo/robots) และ noindex จริง เปิด AutoSSL แล้วแต่ UI ยัง self-signed Public DNS, 1.1.1.1 และ authoritative pibul1 ยังไม่มีชื่อ v2; dns51 query timeout จึงยังไม่ตรวจ browser UI/HTTPS และยังไม่สลับเว็บหลัก รายละเอียด/record ที่ต้องเพิ่มอยู่ docs/GO_LIVE.md
