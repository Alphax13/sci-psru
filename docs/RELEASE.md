# เตรียมเผยแพร่และรับมอบ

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
