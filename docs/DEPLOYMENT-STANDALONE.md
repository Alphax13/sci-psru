# ติดตั้ง SCI PSRU V2 บน cPanel / Passenger โดยไม่ใช้ SSH

ปรับปรุง 15 ธันวาคม 2569 สำหรับ cPanel 138.0.40, Home `/web/science`, Application Path `/web/science/apps/sci-website-v2`, Production, startup `app.js` และโดเมนเป้าหมาย `https://science.psru.ac.th` คู่มือนี้แทนวิธี source ZIP ใน docs/CPANEL.md สำหรับการติดตั้ง Standalone ไม่ได้อนุญาตหรือดำเนินการเปลี่ยน WordPress อัตโนมัติ

## 1. ยืนยันกับ IT ก่อนสร้าง ZIP จริง

ขอข้อมูล **Node.js ที่ Passenger ใช้จริงแบบเต็ม x.y.z**, CPU architecture และ Linux/glibc โครงการต้องใช้ Node >=22.13 พร้อม `node:sqlite` และ `sharp` (prebuilt libvips) โฮสต์ต้องไม่ปิด built-in SQLite ไม่มี MySQL connection string และไม่ต้องสร้าง MySQL database

Workflow ที่เตรียมไว้ build บน Ubuntu 22.04 **Linux x64 / glibc**; หากโฮสต์เป็น ARM64 หรือ musl ต้องเปลี่ยน runner/build environment ให้ตรงก่อน ห้ามใช้ ZIP จาก Windows บน Linux การตรงเฉพาะเลข Node major ไม่ยืนยัน OS/native compatibility

ขอให้ IT ยืนยันว่า Passenger อ่าน Application Path ได้, มี HTTPS, เขียนฐานข้อมูลและ Next cache ได้ และไม่มีคำสั่ง npm install/build อัตโนมัติที่บังคับรันเมื่อ register แอป ถ้า Node ไม่รองรับ ต้องให้ IT เปลี่ยนเฉพาะแอปนี้ ไม่เปลี่ยน runtime ของ ETMS/แอปอื่นเอง

**ขณะจัดทำคู่มือ Node ของโฮสต์ยังไม่ทราบ และยังไม่ได้รัน workflow/Passenger จริง** ตัวเลข Node ใน manifest มาจาก build runner ไม่ใช่การตรวจโฮสต์ ZIP จะเริ่มไม่ได้ถ้า OS/architecture/Node เต็มต่างจาก manifest

## 2. สร้างไฟล์ผ่าน GitHub Actions บนเว็บ

1. นำ source พร้อมไฟล์ `.github/workflows/cpanel-standalone.yml` และ lockfile ขึ้น repository ที่คุณมีสิทธิ์ ห้าม commit `.env.local`, token หรือฐานข้อมูล
2. เปิด GitHub → repository → **Actions → Build cPanel Standalone ZIP → Run workflow** (workflow ต้องมีอยู่บน default branch เพื่อให้มีปุ่ม)
3. ช่อง `node_version` ใส่เลขเต็มที่ IT ยืนยัน เช่นรูปแบบ `22.x.y` โดยแทน x/y ด้วยเลขจริง ไม่ใส่ `v`, `latest` หรือเพียง `22`
4. `site_url` ใส่ HTTPS origin ที่จะใช้จริง ไม่มี path เช่น `https://science.psru.ac.th`; `indexable` ปิดไว้ระหว่างตรวจและเปิดหลังอนุมัติเผยแพร่เท่านั้น
5. กด Run workflow รอครบทุกขั้น: npm ci, lint, typecheck, unit tests, production build, ตรวจ native bindings, health/SSR/assets, CMS browser flow, ZIP integrity และทดสอบเริ่มจาก ZIP ที่แตกไปอีกโฟลเดอร์
6. ดาวน์โหลด artifact `sci-website-v2-linux-x64-node-...` แล้วแตก artifact บนเครื่องตนเอง จะได้ **sci-website-v2.zip**, `.zip.sha256` และ `deployment.json` อัปโหลดเฉพาะ ZIP ภายในนี้เข้า cPanel

ไม่ต้องตั้ง cPanel password, SSH key, CMS hash หรือ Facebook token ใน GitHub Actions workflow นี้สร้าง artifact เท่านั้น ไม่มี deploy step

เครื่อง Linux สำหรับ build เอง: ติดตั้ง Node รุ่นตรงกับโฮสต์, Python3 และ Playwright Chromium แล้วใช้

```sh
npm ci --include=dev
npx playwright install --with-deps chromium
export HOSTING_NODE_VERSION="เลขเต็มที่ยืนยันแล้ว"
export SITE_URL="https://science.psru.ac.th"
export SITE_INDEXABLE="false"
npm run lint
npm run typecheck
npm test
npm run deploy:standalone
```

ผลจริงอยู่ `dist/sci-website-v2.zip`; คำสั่ง deploy:zip build ใหม่ทุกครั้งและหยุดถ้าทดสอบไม่ผ่าน เครื่อง Windows ใช้ `npm run deploy:standalone -- --local-validation` เพื่อตรวจเฉพาะเครื่องนั้นได้ ผลแยกที่ `dist/local-validation/` **ห้ามอัปโหลดชุดนี้ไป Linux**

## 3. โครงสร้างภายใน ZIP

```text
app.js                    # Passenger wrapper ตรวจ runtime แล้วโหลด server.js
server.js                 # เซิร์ฟเวอร์ที่ Next สร้างเอง
package.json
deployment.json           # build ID, Node/OS/architecture/publication config
.env.example              # ไม่มี secrets
.next/                    # production server + BUILD_ID + static/
node_modules/             # เฉพาะ runtime ที่ tracing เลือก รวม native bindings
public/                   # รูป ฟอนต์ เอกสาร และ static assets ครบ
src/lib/cms/schema.sql    # อ่านตอนเริ่มฐาน SQLite
scripts/admin-setup.mjs
scripts/export-sql.mjs
DEPLOYMENT.md
```

ไม่มีโฟลเดอร์ครอบ sci-website-v2 ใน ZIP จึง Extract ลง Application Path ได้โดยตรง ไม่มีฐานข่าว/ภาพที่อัปโหลดไว้ใน SQLite, .env จริง, git history, dev dependencies ทั้งชุด หรือ development cache ในแพ็กเกจ ต้องย้ายข้อมูลและเก็บ secrets แยกเอง

## 4. เตรียมพื้นที่ด้วย File Manager

1. เปิด **File Manager → Settings → Show Hidden Files** เพื่อเห็น `.next` และ `.env...`
2. สร้าง `/web/science/apps/sci-website-v2` อย่า Extract ลง `public_html` ของ WordPress
3. สร้าง `/web/science/app-data/sci-website-v2` แยกจาก Application Path เพื่อเก็บฐานถาวร ใช้สิทธิ์ให้บัญชีที่ Passenger รันเขียนได้ (เช่น directory 700 / database 600 เมื่อเป็นเจ้าของเดียวกัน); ไม่ใช้ chmod777
4. อัปโหลด `sci-website-v2.zip` เข้า Application Path → **Extract** ตรวจว่ามี `app.js` ที่ระดับ `/web/science/apps/sci-website-v2/app.js` พร้อม `.next`, public และ node_modules ครบ
5. หากเคยใช้ CMS แล้ว **อย่าปล่อยให้สร้างฐานว่างทับงานเดิม**: ขอให้ IT สำรอง/กู้คืนฐานเดิมไปยังพื้นที่ถาวรนี้ก่อนเริ่มแอป ไม่รวม DB ลง deployment ZIP; SQL export มีข้อมูลร่าง/ประวัติ จึงต้องเก็บเป็นส่วนตัว

ฐานใหม่จะ seed รายการคณะ/หลักสูตร/บุคลากรจากข้อมูลที่ bundled ไว้ แต่ไม่ได้สร้างข่าวที่เคยมีใน SQLite ของเครื่องพัฒนาให้เอง

## 5. ตั้ง env ตรงไหน

ไป **cPanel → Software → Application Manager → Edit แอป → Environment Variables → Add Variable** ใส่ชื่อใน Variable Name และค่าใน Value **แยกช่องกัน ไม่ใส่ NAME= ในช่อง Value** แล้ว Save / Deploy ตาม UI ถ้าไม่มี section นี้ ให้ IT เปิด `ea-apache24-mod_env` หรือใช้ไฟล์ด้านล่าง

ทางเลือก: File Manager → Application Path → สร้าง `.env.production.local` และวาง KEY=VALUE ทีละบรรทัด ตั้ง permission600 ให้อ่านได้เฉพาะเจ้าของ ห้ามวางใน public/public_html, อย่าเก็บ `.env.local` เก่าทับค่าที่ต้องการ เพราะ Next ให้ลำดับสำคัญกว่าไฟล์ production.local; env ที่ตั้งผ่าน Passenger มีลำดับสูงกว่าไฟล์

ตัวอย่าง **ให้แทน CMS_ADMIN_HASH ด้วยค่าจริงก่อนใช้**:

```dotenv
CMS_DATABASE=/web/science/app-data/sci-website-v2/faculty.sqlite
CMS_ADMIN_HASH=REPLACE_WITH_GENERATED_SALT_COLON_HASH
SITE_URL=https://science.psru.ac.th
SITE_INDEXABLE=false
PROGRAMS_ENABLED=true
RESEARCH_ENABLED=true
RESEARCH_PORTAL_URL=https://sci-tech-research-portal.vercel.app/
RESEARCH_TIMEOUT_MS=10000
SMART_PORTAL_URL=https://sciplatform.psru.ac.th/
SMART_TQF_ENABLED=true
SMART_TIMEOUT_MS=8000
CONTENT_REVALIDATE_SECONDS=900
ADMISSION_URL=https://reg.psru.ac.th/
FACEBOOK_POSTS_ENABLED=true
FACEBOOK_AUTO_SYNC=false
FACEBOOK_ALBUM_ENABLED=true
```

- **CMS_DATABASE**: absolute path ของฐานเดิม/ฐานใหม่ที่ต้องใช้ ต้องมี parent directory เขียนได้ เก็บไว้นอก app เพื่อ update/rollback โดยไม่ทับข้อมูล
- **CMS_ADMIN_HASH**: ไม่ใช่รหัสผ่านธรรมดา รูปแบบ salt32hex:hash128hex หากมีค่าตั้งอยู่แล้วในเครื่อง ให้คัดลอกเฉพาะค่านั้นไป cPanel ถ้าต้องตั้งรหัสใหม่ ให้รัน `npm run admin:setup` ใน Terminal **เครื่องตนเอง** (ไม่ต้องใช้ SSH เซิร์ฟเวอร์) แล้วเปิด `.env.local` คัดลอกค่าหลัง `CMS_ADMIN_HASH=` ห้ามส่งค่าในแชต สคริปต์จะขอ RESET หากเปลี่ยนรหัสเดิม
- **SITE_URL / SITE_INDEXABLE**: ต้องตรงกับ inputs ตอน build เพราะ headers/robots และ config บางส่วนถูก build ไว้แล้ว การเปลี่ยนแค่ env ไม่พอ ให้สร้าง ZIP ใหม่เมื่อเปลี่ยนโดเมน/การ index
- **FACEBOOK_AUTO_SYNC=false**: เริ่มโดยไม่เรียก API อัตโนมัติ ถ้าจะเปิด ให้เจ้าของ Page ยืนยันสิทธิ์และ contract แล้วตั้ง PAGE_ID, PAGE_ACCESS_TOKEN, GRAPH_VERSION ตาม .env.example และเปลี่ยน auto sync เป็น true Token อยู่ server เท่านั้น
- ไม่ต้องตั้ง MYSQL_*, DATABASE_URL หรือ JWT_SECRET; ไม่ต้องเพิ่ม NEXT_PUBLIC_ ให้ secret ใด ๆ ไม่ตั้ง STATIC_EXPORT=true และปล่อย Passenger จัดการ PORT

บันทึก env แล้ว restart ผ่านกลไก Passenger; UI Meridian/App Env ใช้ Redeploy ตามคู่มือของ Meridian ซึ่งเป็นอีก deployment mode หนึ่ง คู่มือนี้ใช้ Application Manager/Passenger

## 6. ลงทะเบียน Application Manager

| ช่อง | ค่า |
|---|---|
| Application Name | SCI PSRU Website V2 |
| Application Path (relative to Home) | `apps/sci-website-v2` |
| Deployment Environment | Production |
| Startup File (ถ้ามีช่อง) | `app.js` |
| Base Application URL (ถ้ามีช่อง) | `/` |
| Deployment Domain | โดเมนทดสอบที่อนุมัติก่อน; science.psru.ac.th เมื่อพร้อมสลับจริง |

Passenger ใช้ app.js เป็นค่าเริ่มต้น เริ่ม Next generated server โดยตรง ไม่มี npm install/build บนเซิร์ฟเวอร์ ไม่ต้องกด Enable Dependencies เพราะ runtime dependencies มาใน ZIP แล้ว โครงการไม่มี basePath สำหรับ `/v2` ถ้าจะตรวจโดยไม่กระทบ WordPress ให้ใช้โดเมนทดสอบแยกพร้อม SSL และ build SITE_URL ให้ตรง

**ไม่กด Deploy ผูกทับ science.psru.ac.th จน IT วางแผน routing/backup/rollback ของ WordPress แล้ว** การวางแอปในโฟลเดอร์แยกไม่ยืนยันว่าโดเมนจะเสิร์ฟ Node/PHP คู่กันได้ ต้องรักษา wp-admin, wp-login.php, wp-json, wp-content, legacy URLs และ ETMS ตามที่ใช้งานจริง ไม่มี .htaccess ที่เขียนทับระบบเดิมให้อัตโนมัติ

## 7. ตรวจและอ่าน log

เปิด `https://โดเมนที่ผูก/api/health` ต้องได้ HTTP200 พร้อม `{"status":"ok","database":"ok"}`; HTTP503 หมายถึง DB ใช้ไม่ได้ endpoint ไม่ส่ง path/secret/รายละเอียด exception และไม่เรียก API ภายนอก แต่ตรวจนี้ไม่รับรองบริการภายนอก/สิทธิ์ผู้ดูแลทั้งหมด

ตรวจ `/`, `/news`, `/programs`, `/research`, `/services`, `/personnel`, `/about/board`, `/downloads`, รูป/ฟอนต์/JS/CSS และ `/admin` บน HTTPS แล้วทดลองข่าวร่าง→เผยแพร่→ถอนข่าวด้วยข้อมูลที่อนุญาต ตรวจรูปและ login/logout สุดท้าย หากคง WordPress ให้ตรวจ login/media/URLs เดิมด้วย

ดู File Manager ที่ `Application Path/logs/` ตาม log location ของ cPanel และหน้า Errors ของโฮสต์ ถ้าไม่มีไฟล์ ให้ IT แจ้ง Passenger/Apache error log ของแอปจริง อย่าเดาตำแหน่ง stderr.log ว่าใช้ได้ทุกโฮสต์ ห้ามโพสต์ env/token/database dump ใน log ที่ส่งตรวจ

| ข้อผิดพลาด | ตรวจ/แก้ |
|---|---|
| Runtime mismatch | Node รุ่นเต็ม/OS/CPU ต่างจาก deployment.json สร้าง ZIP ใหม่ให้ตรง |
| node:sqlite ไม่พบ | Passenger ใช้ Node เก่าหรือปิด SQLite ให้ IT ตรวจ runtime จริง |
| sharp/ELF/GLIBC error | native binary ไม่ตรง OS/CPU/libc สร้าง Linux build ที่เข้ากันได้ ห้ามแทนด้วย Windows node_modules |
| Health503 / unable to open database | CMS_DATABASE/parent permissions/ดิสก์เต็ม ตรวจพื้นที่ถาวร |
| Missing BUILD_ID / server.js | Extract ผิดชั้นหรือตก dotfiles แตก ZIP ให้ครบ |
| login ไม่ติด | HTTPS, hash ถูกต้อง, env ใหม่มีผล และคุกกี้ production secure |
| Server Action403 | ให้ IT ตรวจ Host/Origin/X-Forwarded-Host ของ reverse proxy ให้ตรงโดเมน ไม่แก้ด้วย wildcard allowedOrigins |
| CSS/JS404 | .next/static/public ตกหล่นหรือ Apache routing ไป WordPress |
| 503 ก่อนแอปพร้อม | ดู Passenger log, startup app.js และ spawn timeout ของโฮสต์ |

## 8. Update และ Rollback ผ่าน File Manager

1. เก็บ ZIP เดิม+checksum+deployment.json, env และสำรองฐาน SQLite ที่กู้คืนได้ก่อนอัปเดต หากจะ copy ไฟล์ฐานตรง ๆ ต้องหยุดแอป/ปิดการเขียนก่อนและดูแล journal/WAL ร่วมกัน; แนะนำ SQL export/backup ที่สอดคล้องกันโดย IT ไม่ดาวน์โหลดฐานที่ยังเขียนอยู่แบบสุ่ม
2. Build ZIP ใหม่ด้วย Node/โดเมน/indexing ที่ตรง แตกลง sibling folder ใหม่ เช่น `/web/science/apps/sci-website-v2-next` ตรวจความครบถ้วน ห้าม Extract ทับ directory ที่กำลังรันจนเหลือไฟล์เก่าปะปน
3. ตั้ง env ของ release ใหม่ให้ชี้ **CMS_DATABASE เดิมใน app-data** และ hash เดิม หากใช้ไฟล์ env ต้องคัดลอกเฉพาะไฟล์ที่ถูกต้องมาวางใหม่ ไม่รวมเข้า ZIP
4. ในช่วงบำรุงรักษา ให้เปลี่ยน Application Path ใน Application Manager ไป folder ใหม่ตาม UI/ข้อกำหนดโฮสต์ แล้ว restart ไม่รันสอง release เขียนฐานเดียวกันระหว่างสลับ ตรวจ health และ critical flows ก่อนเปิดใช้งาน
5. Rollback โดยคืน Application Path/env และ restart release เก่า หากโฮสต์ใช้ fixed path ให้ IT หยุดแอปแล้วเปลี่ยนชื่อโฟลเดอร์ผ่าน File Manager ก่อนเริ่มใหม่ ไม่ลบ release เดิมระหว่างสลับ
6. **ไม่ restore ฐานเก่าทับฐานล่าสุดอัตโนมัติ** เพราะจะสูญเสียข่าว/การแก้ไขใหม่ ถ้ามี schema change ให้ทดสอบ backward compatibility กับสำเนาฐานและเตรียมแผนกู้คืนก่อน rollout รุ่นนี้ไม่มี destructive migration ใหม่

หากไม่มีช่อง restart ให้ใช้ File Manager สร้าง `tmp` ใน app root แล้วสร้าง/แก้ไข `tmp/restart.txt` เพื่อเปลี่ยน modification time ตามวิธี Passenger/cPanel ไม่ต้องใช้ SSH

## เอกสารอ้างอิง

- [Next.js standalone/output tracing, assets และ env](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [cPanel Application Manager/env](https://docs.cpanel.net/cpanel/software/application-manager/)
- [cPanel Node.js startup/restart/logs](https://docs.cpanel.net/knowledge-base/web-services/how-to-install-a-node.js-application/)
- [Passenger automatic reverse port binding](https://www.phusionpassenger.com/docs/advanced_guides/in_depth/node/reverse_port_binding.html)
