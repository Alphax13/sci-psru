# เตรียมเผยแพร่และรับมอบ

## Dependency refresh — 15 ธันวาคม 2569

ตรวจ npm registry ด้วย `npm outdated --json`, peer dependencies ด้วย `npm view` และอัปเดตแพ็กเกจทางอ้อมด้วย `npm update` โดยไม่ใช้ force หรือ legacy-peer-deps

| แพ็กเกจ | เดิม | ใช้งานหลังอัปเดต |
|---|---|---|
| lucide-react | 1.91.0 | 1.92.0 |
| @types/react | 19.3.3 | 19.3.4 |
| prettier | 3.10.2 | 3.10.3 |
| typescript-eslint (ทางอ้อม) | 8.75.0 | 8.76.0 |
| Next.js / React | 16.5.1 / 19.3.1 | รุ่นล่าสุดอยู่แล้ว |
| TypeScript | 6.0.3 | คงและ pin 6.0.3 |
| ESLint | 9.39.5 | คงและ pin 9.39.5 |

ข้อจำกัดที่ตรวจได้จาก registry: TypeScript ล่าสุด 7.0.2 อยู่นอก peer range `>=4.8.4 <6.1.0` ของ eslint-config-next@16.5.1 ส่วน ESLint ล่าสุด 10.17.0 อยู่นอก peer ranges ของ eslint-plugin-import@2.32.0, eslint-plugin-jsx-a11y@6.10.2 และ eslint-plugin-react@7.37.5 ที่ config นี้ใช้งาน ทดลอง ESLint 10 แล้ว lint ผ่านแต่ npm ls รายงาน invalid peer dependencies จึงคืนเป็น 9.39.5 เพื่อให้ dependency tree ถูกต้อง npm แจ้ง deprecation ของ ESLint 9 แล้ว ต้องติดตามการรองรับ major ใหม่ของ config/plugins ไม่อ้างว่าแพ็กเกจทุกตัวเป็น latest major

ผลหลังอัปเดต: npm ls ผ่าน ไม่มี invalid dependencies; npm outdated เหลือเฉพาะ ESLint/TypeScript สองรายการข้างต้น; npm audit รายงาน 0 vulnerabilities ตรวจด้วย Node 26.13.0 / npm 11.20.0 บน Windows ไม่ได้อัปเกรด Node/npm ทั้งเครื่องหรือบนเซิร์ฟเวอร์ ไม่เปลี่ยนฐานข้อมูล production และไม่ deploy

ขั้นต่อไป: เมื่อ config/plugins รองรับแล้ว ค่อยอัปเดตสอง major นี้พร้อมทดสอบครบอีกครั้ง ก่อนนำชุดนี้ขึ้นโฮสต์ต้อง build บน Linux/runtime เป้าหมายและทบทวนข้อมูล/สิทธิ์ตามรายการด้านล่าง

เอกสารนี้เป็นขั้นตอนตรวจเทคนิคหลัง Phase1–5 ไม่ใช่การอนุมัติเผยแพร่ ไม่มีการ deploy ในงานนี้

## ตรวจในเครื่อง

```powershell
npm ci
npm run verify
npm run start -- --hostname 127.0.0.1
# terminal อื่น
npm run test:e2e
npm run check:release
npm run measure:performance
```

verify รัน lint → typecheck → unit/adapter → production build และหยุดเมื่อขั้นใดไม่ผ่าน; e2e ใช้ Chromium ที่ติดตั้งจากขั้นตอน README. การผ่านไม่แทนการตรวจเนื้อหาของคณะ

`check:release` อ่านเฉพาะ environment ของ shell ไม่เปิด .env/.env.local และไม่พิมพ์ค่าตัวแปร/credentials. Default ตรวจ preview ซึ่งต้อง noindex; ใช้ `-- --production` ตรวจ config สำหรับโดเมนที่เจ้าของอนุมัติแล้วเท่านั้น. ผล configurationPassed ไม่ใช่สิทธิ์deploy; institutionalApproval คง not-assessed

ตัวแปรที่Nextอ่านจาก.env.localต้องตั้งในshellของคำสั่งcheckให้ตรงกันเอง ไม่คัดลอกsecretไฟล์หรือใช้คำสั่งprintenvironmentทั้งหมด รายการenvสาธารณะอยู่.env.example

## สิ่งที่ต้องรับรองก่อน production

- เจ้าของเว็บอนุมัติโดเมนและ deploy; ตั้ง SITE_URL เป็น HTTPS origin เท่านั้น ไม่มี path/query/credentials/customport และ SITE_INDEXABLE=true หลังอนุมัติแล้ว
- เจ้าของคณะตรวจข้อมูลติดต่อ รายการประกาศ/ITA/จัดซื้อจัดจ้างที่ต้องรักษา และสิทธิ์ภาพ/ตรา
- เจ้าของหลักสูตรรับรองสถานะเปิดสอน/รับสมัครและเอกสารปัจจุบัน แก้ PDF สาธารณสุขศาสตร์ที่หน้าปกขัดแย้ง เพิ่มเอกสารบัณฑิตศึกษา
- เจ้าของพอร์ทัลวิจัยยืนยัน reuse/load และ API contract ที่มั่นคง ปัจจุบันเป็น public HTML adapter
- เจ้าของ SCI SMART ยืนยัน published-only document schema/field/URL/permissions ก่อนเปิด TQF non-empty; ขณะนี้ตรวจได้เฉพาะ empty response ไม่มี private workflows/SSO
- ตรวจ staging ด้วยผู้ใช้จริง รวม keyboard/screenreader, Safari/Firefox/มือถือจริง และเครือข่ายใช้งานจริง ยังไม่อ้างว่าได้ตรวจแทนแล้ว

## SEO configuration

`src/config/publication.ts` เป็นแหล่งเดียวสำหรับindexingในlayout/page metadata, robots, sitemap และheader. ค่าว่าง/ผิดรูปแบบ/HTTP/local/private/reservedexamplehosts/URLมีpathหรือquery คืน noindex และไม่สร้างcanonical/sitemapURL แทนการthrow. Validoriginอย่างเดียวไม่ทำให้indexable ต้องflagtrueด้วย; flagไม่ใช่หลักฐานการอนุมัติจากคณะ

การเปลี่ยน server env หลัง build ต้อง build/restart ใหม่เพื่อไม่ให้metadata/ISR/staticroutesค้างจากbuildเดิม. Previewคงnoindexรวมaccessibilitypageด้วย

## การวัดประสิทธิภาพ

`npm run measure:performance` เปิดChromiumใหม่ต่อviewport375/1440 ใช้CDP4xCPU, downstream1.6Mbps, latency150ms, clientcacheปิด แล้วอ่านLCP/CLSผ่านPerformanceObserverหลังload+fontsและสังเกตเพิ่ม1.5s. ผลพิมพ์JSONไม่เขียนไฟล์อัตโนมัติ เปลี่ยนURLด้วยPERFORMANCE_BASE_URLสำหรับstagingที่ได้รับอนุญาต

เป็นsingle-runlocal-lab; server/NextImage/upstreamcacheอาจwarm ไม่มีpercentile75, ไม่มีfieldINPและไม่แทนCoreWebVitalsจริง CLSใช้maxsessionwindow1s-gap/5sตามรายการlayoutshiftที่สังเกตได้ ไม่รวมrecentinput. LCPอาจยังเปลี่ยนหลังobservationwindow ห้ามอ้างผ่านเกณฑ์ผู้ใช้จริงจากตัวเลขนี้หรือเปลี่ยนค่าทดสอบเพื่อให้ผ่าน

## เมื่อแหล่งข้อมูลเปลี่ยน/ใช้ไม่ได้

ดูINTEGRATION.mdสำหรับtimeout/cache/limits/allowlists. UIต้องแสดงunavailableแทนข้อมูลที่ไม่ยืนยัน ตรวจด้วยadapterfixturesหรือdisableflagsในlocal/staging ห้ามทดสอบด้วยการทำระบบจริงล่มหรือปลอมdataว่ามาจากคณะ

ถ้าต้องrollbackหลังการdeployที่อนุมัติในอนาคต ให้ใช้artifact/configก่อนหน้าที่ตรวจแล้วและrestartผ่านกระบวนการโฮสติ้งที่เจ้าของเลือก ไม่แก้ฐานข้อมูลWordPress/SCI SMART. ยังไม่เลือกแพลตฟอร์มหรือสร้างproductioncredentialsในงานนี้
