# cPanel Application Manager / Passenger

> **อัปเดตล่าสุด:** ผู้ใช้เลือก static frontend + Laravel/PHP แบบ ETMS แล้ว ใช้ [DEPLOYMENT.md](../DEPLOYMENT.md) และ `npm run deploy:zip` สำหรับชุด PHP โดยไม่ใช้ Passenger ข้อความเกี่ยวกับ Standalone/source ZIP ด้านล่างเป็นประวัติทางเลือกเดิม

> **วิธีปัจจุบัน 15 ธันวาคม 2569:** สำหรับ Passenger แบบอัปโหลด ZIP ที่ build เสร็จแล้วและไม่ใช้ SSH ให้ใช้ [DEPLOYMENT.md](../DEPLOYMENT.md) และ workflow cpanel-standalone.yml แทนขั้นตอน source ZIP ด้านล่าง app.js ปัจจุบันโหลด generated standalone server และต้องมี deployment.json จากชุด deploy:zip ข้อความด้านล่างเก็บเป็นประวัติการติดตั้งเดิม/ทางเลือก Meridian ไม่ใช่ขั้นตอนติดตั้ง Standalone รุ่นปัจจุบัน

## สลับหน้าเว็บโดยเก็บ WordPress — 14 ธันวาคม 2569

คำขอล่าสุดอนุญาตให้เว็บใหม่แทนหน้าสาธารณะโดยเก็บ WordPress ไว้ แทนข้อจำกัด preview ในบันทึกก่อนหน้า ตรวจ UI บัญชี science จริง: Home `/web/science`, WordPress root `/web/science/public_html`, Application Manager ไม่มีแอป และ Meridian มี AI App Hosting / Node.js พร้อมอัปโหลด ZIP และ build อัตโนมัติ เลือก Node 22, npm และ production run mode ได้ จึงไม่ต้องมี Terminal สำหรับเส้นทางนี้

สร้างชุด Meridian ด้วย `python scripts/package-cpanel.py --web-apps` ได้ `artifacts/sci-psru-v2-web-apps.zip` โดย package.json อยู่ราก ZIP สำหรับ framework detection ต่างจากชุด Passenger ที่มีโฟลเดอร์ครอบ ไม่รวม secrets/node_modules/.next ตรวจ integrity พร้อม SHA256

เตรียม URL `https://v2.science.psru.ac.th` ใน wizard เพื่อทดสอบก่อนเปลี่ยนโดเมนหลัก; ค่าใน wizard ไม่ใช่หลักฐานว่า DNS/HTTPS/deployment สำเร็จ ใช้ `SITE_INDEXABLE=false` สำหรับทดสอบ ไม่สร้างฐานข้อมูลใหม่

เมื่อสลับ ให้ `/` กับ Next routes รวม `/_next/` และ local assets ไปเว็บใหม่; `/wp-admin/`, `/wp-login.php`, `/wp-json/`, `/wp-content/`, `/wp-includes/` และ permalink/query บทความเดิมยังเข้า WordPress/PHP ต้องตรวจเส้นทาง ETMS ด้วย ต้องมี WordPress origin ที่เรียกได้โดยไม่ย้อนเข้า Next เกิด loop การคงไฟล์ WordPress อย่างเดียวไม่ได้ยืนยันว่า PHP/API ยังเข้าถึงได้เมื่อผูก Node ที่ root

ก่อนตัดระบบ: ยืนยัน backup ไฟล์+DB ที่กู้คืนได้, ทดสอบแอปจริง, ตรวจวิธีแบ่ง PHP/Node ที่โฮสต์รองรับ และบันทึกกฎเดิมสำหรับ rollback ไม่เปลี่ยน WordPress siteurl/home หรือย้าย hostname โดยยังไม่แก้ URL/allowlist และตรวจข้อมูลจริง

ใช้กับฟอร์ม Register Your Application ที่ผู้ใช้ส่งมา ไม่ใช่การอนุมัติเปลี่ยนเว็บจริง

ผู้ใช้แจ้งว่า ETMS ใช้ Node อยู่แล้ว และบัญชีไม่มี Terminal/SSH จึงไม่ต้องเริ่มจากสมมติฐานว่าไม่มี Node แต่ยังไม่ทราบเวอร์ชัน/วิธีรันที่ Passenger ใช้จริง อย่าถือว่าการมี Application Manager หรือกด Enable Dependencies จะทำให้ build Next.js เสร็จโดยอัตโนมัติ ชุดนี้ไม่มี postinstall ที่สั่ง build โดยซ่อนขั้นตอนไว้

## ทางเลือกผ่านหน้าเว็บโดยไม่ใช้ Terminal

cPanel ในภาพเป็นรุ่น 138 และมีปุ่ม Try the new Meridian theme ตามเอกสารทางการ Meridian มี Websites & Apps / Node.js (AI App Hosting) ที่ติดตั้ง dependencies, build และเริ่มแอปจาก ZIP/Git ผ่าน UI ได้ หากผู้ให้บริการเปิด Web Apps ให้บัญชีนี้ การมี Node สำหรับ ETMS ไม่ได้ยืนยันว่าเปิด Web Apps แล้ว

ตรวจเมนูดังกล่าวก่อน หากมีให้เลือก Node.js ที่รองรับโครงการและโดเมนทดสอบจริง โดยเตรียมแพ็กเกจให้ตรงกับ layout/build detection ของ Web Apps แยกจากชุด Passenger ZIP ที่มีโฟลเดอร์ชั้นแรก ไม่กด deploy ทับโดเมน WordPress หรือ ETMS ถ้าไม่มี Web Apps และยังใช้ Application Manager แบบในฟอร์มเดิมโดยไม่มีช่องทาง build จึงให้ผู้ดูแลช่วยขั้นตอน build ตามคำสั่งด้านล่าง ไม่จำเป็นต้องให้ผู้ดูแลทำทุกขั้นตอนเพียงเพราะไม่มี Terminal

อ้างอิง UI build: https://docs.cpanel.net/cpanel/meridian/websites/deploy-a-website-with-nodejs/

ข้อความส่งผู้ดูแล:

> ต้องการทดสอบเว็บไซต์ Next.js ของคณะผ่าน cPanel Application Manager / Passenger ขอให้ตรวจ Node.js ที่ Passenger ใช้ให้เป็น 22.13 ขึ้นไป จากนั้น Extract source ZIP ใน Home ให้ได้โฟลเดอร์ sci-psru-v2 ติดตั้งด้วย npm ci --include=dev ตั้งค่า .env.production.local จาก .env.example (SITE_INDEXABLE=false) และรัน npm run build ให้สำเร็จ Startup file คือ app.js ขอใช้โดเมนทดสอบแยกที่ root / และ HTTPS โดยไม่เปลี่ยน science.psru.ac.th, public_html หรือ WordPress เดิม โปรดยืนยันผล build และเวอร์ชัน Node ที่ Passenger ใช้ก่อนลงทะเบียนแอป

## ชุดอัปโหลด

สร้างในเครื่องต้นทางด้วย `python scripts/package-cpanel.py` ได้ `artifacts/sci-psru-v2-cpanel-source.zip` และ SHA256 ภายใน ZIP มีโฟลเดอร์ `sci-psru-v2` อยู่ชั้นแรก รวม source/public/lockfile/app.js และ `.env.example` ไม่มี `.env.local`, `.next`, node_modules หรือ credentials ไม่ใช้ build และ native dependencies จาก Windows บน Linux

## เตรียมเซิร์ฟเวอร์ก่อนลงทะเบียน

1. ตรวจว่ามี Node.js 22.13+ ที่ Passenger ใช้จริง และ Terminal/SSH สำหรับ npm หาก `node -v` ไม่พบคำสั่ง ให้ผู้ดูแลแจ้ง path ของ Node/npm ที่ติดตั้ง ไม่สรุปว่าไม่มี Node เพียงเพราะ shell PATH ยังไม่ตั้ง และไม่เปลี่ยน Node ทั้งเซิร์ฟเวอร์เอง
2. สร้างโดเมนทดสอบที่ใช้ root path `/` และ HTTPS ผ่าน cPanel Domains หรือผู้ดูแล DNS ต้องเป็นชื่อที่มีอยู่/ได้รับอนุญาตจริง ไม่ใช้ subfolder ของเว็บเดิม เพราะโครงการยังไม่ได้ตั้ง Next basePath
3. ใน File Manager ไปที่ Home ของบัญชี cPanel (จากภาพคือ `/web/science`) อัปโหลด ZIP แล้ว Extract ที่ Home จะได้ `sci-psru-v2/app.js`, `sci-psru-v2/package.json` ฯลฯ ไม่ Extract ลง public_html ของ WordPress
4. เปิด Terminal/SSH แล้วใช้ Node/npm ของเวอร์ชันที่ตรวจสอบแล้ว:

```sh
node -v
npm -v
cd ~/sci-psru-v2
npm ci --include=dev
cp .env.example .env.production.local
```

ใช้ `cp` เฉพาะครั้งแรกที่ยังไม่มี `.env.production.local` หากมีแล้วให้แก้ค่าของเดิม อย่าทับไฟล์นั้น `SITE_INDEXABLE=false` สำหรับทดสอบ ส่วน `SITE_URL` ตั้งเป็น HTTPS origin ของโดเมนทดสอบจริง ไม่ใส่ path ใช้ File Manager editor ตั้ง env โดยไม่แสดง secrets ใน chat

```sh
npm run build
```

ต้อง build สำเร็จก่อนลงทะเบียน โฮสต์ต้องมี RAM/CPU/พื้นที่เพียงพอสำหรับ build Next.js ปุ่ม Enable Dependencies ของ cPanel ไม่ได้ทดแทน `next build` หากไม่มี Terminal/SSH ให้ผู้ดูแลรันคำสั่งนี้ในโฟลเดอร์แอป ไม่ใช่อัปโหลด Windows build ไปใช้แทน

## ค่าบนฟอร์มที่ส่งมา

| ช่อง | ค่า |
|---|---|
| Application Name | `SCI PSRU V2 Preview` |
| Deployment Domain | เลือกโดเมนทดสอบจริงที่สร้างไว้ |
| Application Path | `sci-psru-v2` (relative to Home ไม่ใช่ `/web/science/...` หรือ public_html) |
| Deployment Environment | `Production` แม้เป็นโดเมนทดสอบ เพราะใช้ production build |

ฟอร์มในภาพไม่มี Base Application URL ไม่ต้องสร้างค่าหรือเดาช่องที่ไม่มี หากโฮสต์แสดงช่องนี้เพิ่มเติม ให้ใช้ root `/` ของโดเมนทดสอบ โครงการไม่มี basePath สำหรับ `/preview` หรือ `/v2`

หลัง source/dependencies/env/build พร้อม และยืนยันชื่อโดเมนทดสอบแล้ว จึงลงทะเบียนแอป `app.js` คือ startup file ตามค่าเริ่มต้น Passenger ไม่ต้องเปลี่ยน `npm start` เดิม แอปนี้ใช้ custom server ผ่าน Next request handler เพื่อเข้ากับ Passenger ไม่ใช้ `output: standalone` ร่วมกัน

ถ้าหน้า Environment Variables ไม่แสดง ฟังก์ชันนั้นอาจต้องให้ผู้ดูแลเปิด mod_env; แอปยังใช้ `.env.production.local` ที่อยู่นอก public_html ตามวิธีด้านบนได้ ต้องตั้ง env ก่อน build และ restart ให้ตรงกัน

## ตรวจหลังลงทะเบียนบนโดเมนทดสอบ

ตรวจ HTTP/HTTPS, home, /about/board, /downloads, /news พร้อมค้นหา/เปลี่ยนหน้า, รูป, YouTube, CSS/JS และ noindex ดู Passenger logs เมื่อมี 500 โดยไม่ส่ง credentials หรือค่าตัวแปรลับ หาก restart ให้ผู้ดูแลใช้วิธี cPanel/Passenger ที่ติดตั้งจริง หรือสร้าง/แตะ `tmp/restart.txt` ใน app root ตามเอกสาร cPanel

## เปลี่ยนโดเมนจริงในระยะถัดไป

ยังไม่สลับ science.psru.ac.th ในชุดนี้ ต้องสำรอง WordPress ทั้งไฟล์และฐานข้อมูล วาง route/redirect และทดสอบ rollback ก่อน ข่าวยังอ่าน `/wp-json/`, รูปข่าวยังอยู่ `/wp-content/uploads/` และบทความยังเปิด URL เดิม หากให้ Next รับทุก path โดยไม่รักษาเส้นทางเหล่านี้ ข่าว/รูป/บทความเดิมอาจเข้าไม่ได้

การย้าย WordPress ไป hostname ใหม่ต้องแก้ allowlists/adapters/image hosts ของโครงการและตรวจ URL เนื้อหาจริงก่อน เปลี่ยน WORDPRESS_URL อย่างเดียวไม่พอ เพราะโครงการจำกัด host ไว้ ไม่มีการย้ายฐานข้อมูลหรือเปลี่ยนโดเมนอัตโนมัติ

อ้างอิง:
- https://docs.cpanel.net/cpanel/software/application-manager/
- https://docs.cpanel.net/knowledge-base/web-services/how-to-install-a-node.js-application/
- https://nextjs.org/docs/app/guides/custom-server

เอกสาร cPanel ยืนยันว่า domain อยู่ในโหมด document root หรือ app proxy อย่างใดอย่างหนึ่ง ไม่ผสม PHP/Node อัตโนมัติ: https://docs.cpanel.net/knowledge-base/cpanel-product/how-domains-serve-content/ แนวทางที่คง WordPress URL เดิมคือรักษา main domain เป็น PHP/document root แล้วให้ผู้ดูแลตั้ง reverse proxy เฉพาะ Next routes ไปแอปที่แยกไว้ ต้องยืนยัน mod_proxy_http / SSLProxyEngine และกฎรักษา query legacy กับ path ETMS จริงก่อนใช้; SSLProxyEngine ตั้งใน .htaccess ไม่ได้ ตาม https://httpd.apache.org/docs/2.4/mod/mod_ssl.html#sslproxyengine ไม่ใส่ proxy แบบรับ URL ปลายทางจากผู้ใช้
