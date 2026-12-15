# SCI PSRU Website V2.0 — Modern Digital Faculty

## ระบบจัดการเว็บไซต์และฐานข้อมูล SQLite

เว็บอ่านข่าวจากฐานข้อมูลของตนเอง เปิด [คู่มือหลังบ้าน](docs/CMS.md) สำหรับการตั้งบัญชี การสำรองข้อมูล และข้อกำหนดโฮสติ้ง ข้อมูลในคู่มือการขึ้นระบบเดิมที่อ้างถึง WordPress และ static export เป็นประวัติของรุ่นก่อน

Phase1 หน้าแรก, Phase2 Smart News Center, Phase3 Curriculum Explorer, Phase4 Research & Innovation และ Phase5 SCI SMART Integration ของคณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม ใช้ Next.js16 App Router, React19, TypeScript strict, Tailwind4 และ npm lockfile ภาษาหลักไทย เวลา Asia/Bangkok

ต้นแบบเดิมเก็บที่ `index.html` สำหรับอ้างอิงเท่านั้น แอปใหม่เริ่มจาก `src/app` ไม่มีการ deploy หรือแก้เว็บไซต์เดิม

สำหรับ cPanel ดู [docs/CPANEL.md](docs/CPANEL.md): ถ้าเปิด Meridian Web Apps สามารถ build/deploy ผ่าน UI ได้ ส่วน Application Manager / Passenger มี startup `app.js` และ source ZIP จาก `python scripts/package-cpanel.py` ไม่รวม secrets, Windows build หรือ node_modules ใช้ Node.js 22.13+ และ build บน Linux ก่อนลงทะเบียนบนโดเมนทดสอบ หากไม่มีทั้ง Terminal/SSH และ UI build จึงให้ผู้ดูแลช่วยขั้นตอน build

## การเลือกภาษา

เลือกไทย อังกฤษ หรือจีนตัวย่อจากแถบด้านบน เว็บเริ่มต้นเป็นภาษาไทยและอ่านค่าจาก localStorage คีย์ `sci-language` (th, en, zh-CN) หลัง JavaScript ทำงาน ไม่ต้องตั้งค่า API เพิ่มเติม

เพิ่มคำแปลใน `src/config/translations.json` ใช้ข้อความไทยเป็นคีย์และเรียงคำแปลอังกฤษก่อนจีน ใช้ `<T text="ข่าวสาร" />` ใน JSX ข้อมูลที่ไม่มีคำแปลจะแสดงตามต้นฉบับ

## เริ่มใช้งาน

ใช้ Node.js22.13+ (ตรวจด้วย Node24.19.0) และ npm

```powershell
npm ci
Copy-Item .env.example .env.local
npm run admin:setup
npm run dev
```

เปิด http://localhost:3000 คำสั่ง Copy-Item ใช้เมื่อยังไม่มี .env.local; ปรับค่าเฉพาะที่จำเป็น ไม่มี credentials ในตัวอย่าง

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
npm run start
```

หลัง Phase1–5 เพิ่มระยะเสริมตรวจความพร้อม: `npm run verify` รัน lint/typecheck/unit/build ตามลำดับ, `npm run check:release` ตรวจ preview configuration แบบไม่เปิดไฟล์secret และ `npm run measure:performance` วัดLCP/CLSแบบlocal-labเมื่อเปิดproductionpreviewแล้ว. ขั้นตอนและข้อรับรองที่ยังค้างอยู่ใน [docs/RELEASE.md](docs/RELEASE.md); ไม่ใช่คำสั่งdeploy

`npm run typecheck` สร้าง generated route types ให้อัตโนมัติด้วย `next typegen` ใช้ `npm run build` ก่อน start เสมอ

## Browser tests

```powershell
npx playwright install chromium
# Terminal 1: npm run build แล้ว npm run start
# Terminal 2:
npm run test:e2e
```

Playwright ทดสอบ Chromium ที่ 320,375,768,1024,1440px, menu/focus/Escape, filters/search/empty, preview headers/SEO และ axe accessibility. เปลี่ยน URL ผ่าน PLAYWRIGHT_BASE_URL ได้ ผลรันทดสอบจริงและข้อจำกัดอยู่ [docs/QA.md](docs/QA.md)

ทดสอบระบบหลังบ้านหลังจาก build ด้วยฐานข้อมูลชั่วคราว

```powershell
npm run test:cms
```

หากใช้ Chrome ที่ติดตั้งในเครื่อง ตั้ง `$env:TEST_BROWSER='chrome'` ก่อนรัน ส่วนชุดทดสอบ archive เดิมบางรายการต้องมีข่าวเผยแพร่หลายหน้า

## ฟีเจอร์

- Utility links, official logo, sticky navigation, keyboard/mobile dialog, skip link และ admission CTA
- Static hero ใช้ภาพที่ตรวจจากเว็บไซต์คณะ พร้อมที่มา และ quick access6รายการ
- `/admin` เพิ่มและแก้ไขข่าว อัปโหลดภาพ จัดหมวด เผยแพร่ เก็บเข้าคลัง และปรับข้อมูลคณะ
- `/news` ค้นหา กรองหมวด และแบ่งหน้าจาก SQLite ผ่าน `q`, `category`, `page` เฉพาะข่าวเผยแพร่ เปิดอ่านใน `/news/[id]`
- `/programs` ค้นชื่อ/ปีหลักสูตร กรองระดับการศึกษา และ `/programs/[slug]` แสดงรายละเอียดพร้อมคำอธิบาย/แนวทางอาชีพที่สรุปจาก PDF โดยมีเลขหน้าอ้างอิง; แสดงสถานะรับสมัคร “รอยืนยัน” และไม่แต่งข้อมูลที่ขาด
- ตรวจ PDF ต้นทางได้10ไฟล์ ใช้สรุป9รายการ; เอกสารสาธารณสุขศาสตร์พบชื่อหน้าปกขัดแย้งจึงแสดงให้ตรวจสอบและไม่ใช้สรุปหรือให้ลิงก์ดาวน์โหลดที่รับรองแล้ว; บัณฑิตศึกษาที่ไม่มีเอกสารคงเป็นข้อมูลไม่ทราบ
- `/research` แสดงข่าวหมวด 7 จาก SQL และค้นหาผลงานเผยแพร่จากพอร์ทัลวิจัยของคณะ
- Research adapter อ่านเฉพาะชื่อผลงาน ปี ข้อมูลแหล่งเผยแพร่ และลิงก์ที่แสดงในรายการสาธารณะ ไม่มี API งานวิจัยที่มีสัญญายืนยัน จึงใช้ HTML contract แบบตรวจ schema และแสดง unavailable หากรูปแบบเปลี่ยน ไม่มีการคัดลอกข้อมูลนักศึกษา ผู้ติดต่อ เอกสารภายใน หรือสถิติรวม
- SCI SMART5บริการผ่านพอร์ทัลต้นทาง คง authentication/permissions เดิม (นำระบบรายงานความสะอาดออกชั่วคราวตามคำขอ)
- `/services` รวมบริการแบบรายการ เชื่อมจากเมนู/หน้าแรก/footer พร้อม adapter เอกสาร TQF สาธารณะที่ตรวจ endpoint จริงแล้ว ปัจจุบันเป็น empty response ไม่มีการแสดงข้อมูลภายใน สถานะโมดูล หรือเอกสารที่ยังยืนยัน schema/สิทธิ์ไม่ได้
- ข้อมูลติดต่อที่มีแหล่งอ้างอิง footer ข้อมูลสาธารณะ/จัดซื้อจัดจ้าง/ประกาศ และหน้า accessibility
- Fonts เสิร์ฟในโปรเจกต์ รูปผ่าน Next Image, security headers, preview noindex, robots และ sitemap ตาม environment

## Environment

| ตัวแปร | ค่าเริ่มต้น / การใช้งาน |
|---|---|
| CMS_DATABASE | data/faculty.sqlite ควรใช้ที่เก็บถาวรนอกโฟลเดอร์เว็บบนเซิร์ฟเวอร์ |
| CMS_ADMIN_HASH | ตั้งด้วย npm run admin:setup หากไม่ตั้งจะเข้าสู่ระบบไม่ได้ |
| PROGRAMS_ENABLED | true; false แสดงสถานะข้อมูลหลักสูตรใช้ไม่ได้ (ต้อง rebuild/restart เมื่อใช้ production) |
| RESEARCH_ENABLED | true ปิดด้วย false โดยข่าวใน SQL ยังทำงาน |
| RESEARCH_PORTAL_URL | https://sci-tech-research-portal.vercel.app/ จำกัด origin ที่ตรวจแล้ว |
| RESEARCH_TIMEOUT_MS | 10000; max15000 สำหรับพอร์ทัลวิจัย |
| CONTENT_REVALIDATE_SECONDS | 900; upstream cache max86400 |
| ADMISSION_URL | https://reg.psru.ac.th/ |
| SMART_PORTAL_URL | https://sciplatform.psru.ac.th/ |
| SMART_TQF_ENABLED | true; false ปิดการอ่าน public TQF โดย directory ยังใช้ได้ |
| SMART_TIMEOUT_MS | 8000; max15000 สำหรับ public TQF |
| SITE_INDEXABLE | false สำหรับ preview |
| SITE_URL | เว้นว่างจนกว่าอนุมัติโดเมน |

SITE_URL ต้องเป็นpublicHTTPSoriginไม่มีpath/query/credentials/customport; ค่าผิดหรือlocal/examplehostคงnoindexและไม่สร้างcanonical/sitemapURL. ทุกroute/headerใช้validatorเดียวกัน ไม่throwจากURLผิดรูปแบบ. `check:release` อ่านเฉพาะshellenv ต้องตั้งให้ตรงกับNextenvของเครื่องที่ตรวจ; `-- --production` จะไม่ผ่านหากยังไม่ได้ตั้งโดเมน/flag แต่การผ่านconfigไม่ใช่การอนุมัติเนื้อหาหรือdeploy

ค่าทั้งหมดตั้งฝั่ง server หน้าเว็บอ่าน SQL เมื่อมีคำขอ หลังเปลี่ยน env ให้เริ่มเซิร์ฟเวอร์ใหม่

## โครงสร้าง

```text
src/app/                    pages, metadata, global styles
src/components/layout/      header, dialog, footer
src/components/home/        homepage feature sections
src/components/ui/          shared links
src/config/                 verified links and curriculum snapshot
src/lib/cms/                SQLite, news, sessions
src/lib/integrations/       program/research/SMART adapters
src/lib/validation/         runtime contracts, URL and HTML safety
src/types/                  normalized entities
public/images/              source-verified logo and hero
tests/                      unit/adapter/browser tests
docs/                       sources, design, roadmap and QA
```

## ก่อนเผยแพร่

ยังไม่ deploy production ตามคำสั่งผู้ใช้ ต้องรับรองสิทธิ์ภาพ/ตรา สถานะหลักสูตรปัจจุบัน ข้อมูลติดต่อ ลิงก์ประกาศที่ต้องรักษา และโดเมนตาม [INTEGRATION.md](docs/INTEGRATION.md) ก่อนตั้ง SITE_INDEXABLE=true และ SITE_URL เป็น URL ที่อนุมัติ จึงมี canonical/sitemap และเปิด indexing ได้

ใช้ Node runtime รองรับ ISR/Next Image ไม่ใช่ static export. ตรวจ staging ด้วยข้อมูลและเครือข่ายจริงก่อนขออนุญาต deploy. ยังไม่อ้างว่าผ่าน WCAG ทุกข้อหรือ Core Web Vitals จากผู้ใช้จริง

ESLint9 ถูกใช้เพื่อเข้ากับ peer range ของ plugins ใน eslint-config-next16.5.1; npm แจ้ง deprecated ของ ESLint9 ต้องติดตามเมื่อชุด plugins รองรับ ESLint10 ครบ. npm audit ผลที่ตรวจอยู่ใน QA.md

งานระยะถัดไป: [ROADMAP.md](docs/ROADMAP.md). แนวทางภาพและ intentional deviations: [DESIGN.md](docs/DESIGN.md)

## การอัปเดตข้อมูลหลักสูตร

ยังไม่มี public curriculum API ที่มีสัญญายืนยัน จึงใช้ snapshot จากหน้า official ใน `programs.verified.json`, คำสรุปที่ตรวจแล้วใน `programs.details.json` และหลักฐานเอกสารใน `program-documents.verified.json`. Adapterตรวจ schema/URL/IDเอกสาร/เลขหน้า/ความครบก่อนแสดงผล ไม่ใช่ฐานข้อมูลต้นฉบับใหม่หรือข้อมูลสด

เมื่อแหล่งข้อมูลเปลี่ยน ต้องเทียบชื่อ/ปี/ระดับกับหน้า official และเอกสารใหม่ ตรวจ PDF ต้นฉบับและสถานะกับเจ้าของหลักสูตร อัปเดต source timestamp/page/evidence แล้วรัน checks และ build ใหม่ รายละเอียดการตรวจและข้อขัดแย้งอยู่ [INTEGRATION.md](docs/INTEGRATION.md)

ทดสอบ unavailable สำหรับหลักสูตร: terminalแรกตั้ง `$env:PROGRAMS_ENABLED='false'` แล้ว `npm run dev -- --port 3002 --hostname 127.0.0.1`; terminalอื่นรัน `node tests/browser-programs-unavailable.mjs`. ค่านี้ไม่เปลี่ยนพอร์ทัลมหาวิทยาลัย

## การเชื่อมต่อผลงานวิจัย

ไม่มี URL proxy ให้ผู้ใช้กำหนด เรียกเฉพาะ GET `/research` บนพอร์ทัลที่ตรวจแล้ว พร้อม q/year/index/page. แคชใช้ CONTENT_REVALIDATE_SECONDS; response จำกัด2MB; parser ไม่ execute scripts และไม่อ่าน React data payload เพื่อนำข้อมูลภายในมาแสดง. รายละเอียดสัญญา HTML/สิทธิ์/ข้อจำกัดอยู่ INTEGRATION.md เจ้าของระบบควรยืนยัน permission/load และให้ public API contract ก่อนใช้งาน production

ทดสอบส่วนผลงานใช้ไม่ได้แต่ข่าวยังทำงาน: ตั้ง `$env:RESEARCH_ENABLED='false'` แล้ว `npm run dev -- --port 3003 --hostname 127.0.0.1`; อีกterminalรัน `node tests/browser-research-unavailable.mjs`

## SCI SMART / เอกสาร TQF สาธารณะ

เปิด `/services` สำหรับ directory5บริการและสถานะ TQF. ระบบ login/workflow อยู่ที่พอร์ทัลเดิม ไม่มีการจัดเก็บบัญชีหรือข้อมูลภายใน. Endpoint `/api/public/tqf/documents` ตรวจได้ response ว่างเท่านั้น จึงยังไม่เปิดรายการเอกสารที่ไม่ว่างจนกว่าเจ้าของยืนยัน schema/published-only/สิทธิ์เผยแพร่; รูปแบบที่ยังไม่ยืนยันแสดง unavailable ตามจริง ไม่ใช่ไม่มีเอกสาร ดู [PHASE5.md](docs/PHASE5.md) และ [INTEGRATION.md](docs/INTEGRATION.md)

ทดสอบ unavailable: terminal1 ตั้ง `$env:SMART_TQF_ENABLED='false'` แล้ว `npm run dev -- --port 3004 --hostname 127.0.0.1`; terminal2 รัน `node tests/browser-smart-unavailable.mjs` (ใช้ SMART_OUTAGE_URL เปลี่ยน URL ได้). Directoryยังอยู่แม้ส่วนเอกสาร unavailable

## Homepage color refresh

หน้าแรกปรับสีและองค์ประกอบอ้างอิงเว็บมหาวิทยาลัยเมื่อ14ธันวาคม2569: heroทอง/ภาพคณะจริง ทางลัด6สี ข่าวแบบeditorial หลักสูตรพื้นฟ้า วิจัยเขียวเข้ม และSMARTแบบรายการ ดูแนวคิดใน `docs/design/homepage-color-concept.png` และภาพหน้าจอใน `docs/screenshots/home-color-1440.png` / `home-color-375.png`.

รุ่นปัจจุบันใช้ SQLite ตาม [คู่มือหลังบ้าน](docs/CMS.md)

## หน้าบุคลากร

เพิ่ม `/personnel` พร้อมเมนูdesktop/mobile/utility/footer, เลือก4หมวดและทุกหมวด, ค้นหาชื่อ/ตำแหน่ง/สาขา/อีเมลแบบGET URL, วันที่ดึงข้อมูลและsource links. ข้อมูลดึงจาก4หน้าofficialเป็น147รายการตามหมวด (มีคนซ้ำได้) ใน `src/config/personnel.verified.json` และรูปWebPในpublic/images/personnel/ ไม่ต้องเชื่อมWordPressตอนแสดงหน้านี้

นำเข้าซ้ำแบบmanualหลังตรวจแหล่งข้อมูล:
```powershell
node --conditions=react-server --import tsx scripts/import-personnel.ts
npm run verify
```
Importerอ่านเฉพาะข้อมูลสาธารณะด้วยtimeout/size/hostlimits รูปย่อด้วยsharpที่มีในdependencytreeของNext.jsเดิม ยังต้องตรวจความสดใหม่กับเจ้าของข้อมูลก่อนproduction ดูINTEGRATION.md

## Motion

ติดตั้งMotion15.0.2ผ่านnpmและlockfile ใช้ `src/components/ui/motion-effects.tsx` เพิ่มhero/viewportrevealsและhoverเล็กน้อยบนpageเดิม รองรับprefers-reduced-motionและไม่ซ่อนเนื้อหาเมื่อJavaScriptไม่ทำงาน ไม่มีenvironmentvariablesหรือAPIkeysใหม่ ดูDESIGN.mdสำหรับขอบเขตและQA.mdสำหรับผลทดสอบ

## Facebook

หน้าแรกใช้การ์ดโพสต์Facebookจริง5รายการจากสำเนาpreviewสาธารณะใน `src/config/facebook-posts.verified.json` และรูปlocalในpublic/images/facebook/. แสดงเฉพาะFacebookตามที่ผู้ใช้เลือก ไม่มีiframeหรือการแทนที่ด้วยข่าวWordPress. ตั้ง `FACEBOOK_POSTS_ENABLED=false` เพื่อปิดรายการ; legacyFACEBOOK_EMBED_ENABLED=falseยังรองรับการปิดไว้

ภาพนักศึกษาต้นฉบับที่ผู้ใช้ให้ `public/images/faculties-showcase.webp` อยู่ข้างปุ่มสมัครเรียนท้ายหมวดหลักสูตร. ส่วน#albumแสดงสไลด์โชว์8ภาพขนาดเต็มจากอัลบั้มที่ผู้ใช้ระบุ เก็บที่public/images/album/ พร้อมsourcephotolinksใน `src/config/facebook-album.verified.json`; ตั้ง `FACEBOOK_ALBUM_ENABLED=false` เพื่อปิดรูป

นำเข้าซ้ำแบบmanual:
```powershell
node scripts/import-facebook-posts.mjs
node scripts/import-facebook-album.mjs
npm run verify
```
Importerอ่านเฉพาะDOMสาธารณะที่แสดงจริง ไม่ล็อกอินหรืออ่านprivatepayload ถ้าsourceเปลี่ยนหรืออ่านไม่ได้จะไม่แทนที่snapshotเดิม. นี่ไม่ใช่GraphAPIหรือautomaticfullfeed: date/permalinkของpreviewที่ไม่ทราบเป็นnullและไม่เดา; carouselเป็นภาพที่อ่านสาธารณะได้8ภาพ ไม่ใช่การexportครบทั้งalbum. การอัปเดตอัตโนมัติต้องเชื่อมAPIด้วยสิทธิ์ที่ยืนยันตามINTEGRATION.md ไม่ใส่tokenในclientหรือgit

เมนูเกี่ยวกับคณะครบ 6 รายการ รองรับ desktop/mobile และคีย์บอร์ด โดยปลายทางเป็นหน้าในเว็บใหม่ทั้งหมด ตั้งค่ารายการที่ `src/config/site.ts`

### หน้าเมนูภายในเว็บใหม่

ย้ายเนื้อหา 13 หน้าจากข้อมูลสาธารณะจริง พร้อมหน้ารวม `/gallery`: ประวัติ วิสัยทัศน์ โครงสร้าง ตราสัญลักษณ์ คณะกรรมการ ข้อมูลสาธารณะ ดาวน์โหลด ติดต่อ จุลสาร สื่อการเรียนรู้ และภาพกิจกรรม 3 รายการ เมนู header/footer ที่เดิมไป science.psru.ac.th เปลี่ยนเป็น local routes แล้ว เอกสาร 45 ไฟล์และรูป 23 ไฟล์เก็บในโครงการ ไม่มี iframe เว็บเดิมหรือการ proxy แบบเปิด

นำเข้าข้อมูลหน้าเมนูซ้ำด้วย `node --conditions=react-server --import tsx scripts/import-faculty-pages.ts` แล้วรัน `npm run verify` ข้อมูลอยู่ใน `src/config/faculty-pages.verified.json` พร้อมวันที่นำเข้าและ source URLs หน้าเนื้อหาตรวจ schema/sanitize ซ้ำก่อนแสดง รายการดาวน์โหลดค้นหาได้โดยไม่ใช้ JavaScript

การย้ายหน้าเมนูนี้ไม่ใช่การเปลี่ยน editorial backend ทั้งระบบ: ข่าวยังใช้ REST adapter เดิมและเปิดบทความต้นฉบับ ส่วนรับสมัคร/SCI SMART/Google Drive/Facebook เป็นระบบภายนอกตามหน้าที่เดิม

### การจัดหมวดหน้าแรก
หน้าแรกเรียงหลักสูตรและสมัครเรียน → ข่าวสารและกิจกรรม (รวม Facebook/อัลบั้ม) → วิจัยและนวัตกรรม → บริการดิจิทัล รูปนักศึกษาอยู่ในหมวดการเรียน กำหนดสีพื้น/ระยะห่างของหมวดที่ src/app/home-categories.css; แหล่งข้อมูลและตัวกรองเดิมยังทำงาน

หน้าคณะกรรมการ `/about/board` แยกเป็นตารางรายชื่อ/ตำแหน่งของคณะกรรมการประจำคณะและคณะกรรมการบริหารคณะ ใช้ข้อมูล snapshot เดิมผ่าน presentation adapter โดยรักษาลำดับและการสะกดต้นฉบับ ไม่มีการแก้ข้อมูลบุคลากรในแหล่งต้นทาง

เพิ่มวิดีโอแนะนำหลักสูตรจาก YouTube ที่ผู้ใช้ระบุไว้ในหมวดหลักสูตร เริ่ม autoplay แบบปิดเสียง มี native player controls สำหรับเปิดเสียง/หยุดเล่น และลิงก์ดูบน YouTube ใช้ iframe แบบ lazy load โดยจำกัด CSP เฉพาะวิดีโอ ID x_nQ08CUACU ไม่มี API key เพิ่ม
