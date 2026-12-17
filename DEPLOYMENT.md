# ติดตั้ง SCI PSRU V2 บน cPanel แบบ ETMS — ไม่ใช้ SSH/Node บนโฮสต์

## คู่มือย้ายจาก XAMPP ผ่าน phpMyAdmin · 17 ธันวาคม 2569

สำหรับเว็บที่เปิดบนพอร์ต 3088 ใช้คู่มือนี้กับโดเมนทดสอบก่อน ผู้ดูแลโฮสต์ต้องยืนยัน Home, Document Root, PHP CLI และชื่อฐานข้อมูลจริง ตัวอย่างด้านล่างใช้ Home เป็น `/web/science` และ Document Root เป็น `/web/science/public_html` ไฟล์ API สาธารณะอ้าง backend จาก `dirname(__DIR__, 2)` หากโครงสร้างโฮสต์ต่างกัน ให้ตรวจพาธใน `public-sci-api/index.php` ก่อนใช้งาน

### เลือกวิธีตามข้อมูลที่จะใช้

| งาน | วิธีเตรียมฐานข้อมูล | ค่าที่ต้องตรวจ |
|---|---|---|
| ย้ายงานจาก XAMPP พร้อมข่าว บุคลากร หลักสูตรและรูปที่แก้แล้ว | ทำตามขั้นตอน A–D ด้านล่าง เลือกฐานใหม่ว่าง | เปิด database session/cache เมื่อมีตารางครบ |
| เริ่มจากข้อมูลตั้งต้น | Import `database-initial.sql` เพียงครั้งเดียวในฐานใหม่ว่าง | ใช้ `SESSION_DRIVER=file` และ `CACHE_STORE=file` เพราะ SQL ชุดนี้ไม่มีตาราง sessions/cache |
| อัปเดตเว็บที่เปิดใช้งานแล้ว | เก็บฐานเดิม สำรองและทำตามข้อ 8 | เก็บ .env, APP_KEY, สื่อ และข้อมูลที่ผู้ดูแลเพิ่มไว้ |

### A. เตรียมไฟล์เว็บ

1. ตรวจว่าการแก้ไขล่าสุดอยู่ในโค้ดที่ใช้สร้างแพ็กเกจ รวมถึงไฟล์ใหม่ เลือกวิธี build ตามข้อ 2 หรือ GitHub Actions จาก revision ที่ตรวจแล้ว ชุดทดสอบต้องมี PHP พร้อม GD/WebP, pdo_sqlite และ Composer dependencies ฝั่งพัฒนา
2. ตรวจผล `dist/sci-website-v2.zip` ด้วย `Get-FileHash .\dist\sci-website-v2.zip -Algorithm SHA256` เทียบกับไฟล์ .sha256 ห้ามนำแพ็กเกจของรอบที่ทดสอบล้มเหลวไปใช้
3. สำรองไฟล์เว็บเดิม ฐานเดิม .htaccess และ .env ไว้นอกพื้นที่สาธารณะ เตรียมพื้นที่ staging ว่าง แยกจาก WordPress และ ETMS

### B. ส่งออก CMS จากเครื่องพัฒนา

1. หยุดแก้เนื้อหาชั่วคราว เปิด [phpMyAdmin ในเครื่อง](http://localhost/phpmyadmin/) เลือก `sci_psru_local` → Export → Custom → SQL เลือก Structure and data สำหรับตารางด้านล่าง เปิดตัวเลือกปิดการตรวจ foreign key ชั่วคราวในไฟล์ส่งออก แล้วตรวจว่าท้ายไฟล์เปิดกลับ ไม่เลือก CREATE DATABASE, USE หรือ DROP TABLE
2. เลือก `faculty_settings`, `faculty_content`, `faculty_categories`, `faculty_articles`, `faculty_article_categories`, `faculty_media`, `faculty_audit` และ `migrations` รูปที่บันทึกใหม่อยู่ในแถว blob: ของ faculty_settings ส่วนภาษาและรายละเอียดหลักสูตรอยู่ใน faculty_content ต้องย้ายครบชุด
3. หากใช้ database driver ให้ส่งออก **เฉพาะโครงสร้าง** ของ `sessions`, `cache`, `cache_locks` แยกอีกไฟล์ ไม่ย้ายข้อมูลเซสชัน แคช ล็อก หรือคิวจากเครื่องพัฒนา เก็บไฟล์ SQL เป็นความลับเพราะมีร่างข่าว ข้อมูลบุคลากร และแฮชผู้ดูแล ไม่รวมใน ZIP หรือ Git
4. ถ้ามีไฟล์เก่าที่ `backend/storage/app/private/media/` ให้คัดลอกไปยัง `sci-api/storage/app/private/media/` นอก public_html ด้วย ตรวจ upload limit ของ phpMyAdmin และ max_allowed_packet เมื่อมีรูปขนาดใหญ่

### C. นำเข้าและตั้งค่า

1. สร้างฐานและผู้ใช้ใน cPanel ผูกสิทธิ์เฉพาะฐานนั้น เลือกฐานว่างใน phpMyAdmin → Import ไฟล์จากข้อ B จนครบ **ไม่ต้องนำเข้า database-initial.sql เพิ่ม** หากนำเข้าไม่ครบ ให้ตรวจข้อผิดพลาดและเริ่มในฐานว่างอีกชุด ห้ามนำเข้าซ้ำทับฐานที่เปิดใช้งาน
2. เทียบผล SQL ด้านล่างบนต้นทางและปลายทางก่อนเปิดการซิงก์

```sql
SELECT section, COUNT(*) AS records FROM faculty_content GROUP BY section;
SELECT state, COUNT(*) AS articles FROM faculty_articles GROUP BY state;
SELECT COUNT(*) AS media FROM faculty_media;
SELECT COUNT(*) AS images FROM faculty_settings WHERE name LIKE 'blob:%';
SELECT COUNT(*) AS baseline FROM faculty_settings WHERE name='baseline';
```

3. สร้าง .env สำหรับเซิร์ฟเวอร์ตามข้อ 3 ใช้ APP_KEY ใหม่สำหรับการติดตั้งครั้งแรก ตั้ง HTTPS ให้ตรงโดเมน staging และใช้รหัสแอดมินใหม่เฉพาะเซิร์ฟเวอร์ ห้ามอัปโหลด backend/.env ของเครื่องพัฒนา
4. หากใช้แฮชในฐานข้อมูล ให้สร้าง bcrypt ใหม่ด้วยสคริปต์ข้อ 3 แล้วแก้เฉพาะ payload แถว name=admin_hash ใน faculty_settings **บนฐานใหม่** ผ่าน phpMyAdmin ใส่เฉพาะค่าแฮชไม่รวมเครื่องหมายคำพูด ตั้ง `CMS_DATABASE_ADMIN=true` และเว้น `CMS_ADMIN_PASSWORD_HASH=` ว่าง หากไม่มีแถวดังกล่าวให้เพิ่มแถวหรือเลือกโหมด `CMS_DATABASE_ADMIN=false` แล้วตั้ง bcrypt ใน .env ตามข้อ 3 แทน
5. เมื่อมีตารางโครงสร้างจากข้อ B ครบ จึงตั้ง `SESSION_DRIVER=database` และ `CACHE_STORE=database` หากเลือก file ให้ตรวจสิทธิ์เขียน storage/framework เปิด Show Hidden Files ใน File Manager เพื่อดู .env และ .htaccess

### D. ตรวจรับก่อนสลับเว็บ

- วางไฟล์ตามผังอัปโหลดและข้อ 5 ตรวจ API และ HTTPS ตามข้อ 6 ดูว่า URL ของ API ส่ง JSON จริง ทดลองล็อกอินและออกจากระบบบน staging
- เปิดข่าว WordPress จากหน้าแรกและหน้ารวมข่าว ตรวจว่าอยู่ที่ /news/detail/ และ API อ่าน /wp-json/wp/v2/posts/{id} ได้ ทดสอบข่าวหลายภาษาใน staging ตรวจรูปปกและข่าวร่าง
- ตรวจ /personnel/ ทั้งสี่กลุ่ม /programs/ และหน้ารายละเอียด /research/ และฟอนต์ SCI SMART ตรวจสไลด์อัตโนมัติและปุ่มหยุด
- ตั้ง cron ตามข้อ 7 ตรวจ /sci-api/api/v1/facebook ว่า automatic=true, failed=false และ checkedAt เปลี่ยนหลังรอบที่สำเร็จ เก็บ token ใน .env ของ backend เท่านั้น
- สลับเว็บหลังได้รับอนุมัติเท่านั้น หากพบข้อผิดพลาดให้ใช้ข้อ 8 และตรวจ health, ข่าว, รูปภาพ และเส้นทาง WordPress ซ้ำ

## ข่าวจาก WordPress

Laravel เปิดอ่านข่าวสาธารณะโดยอัตโนมัติ ตั้ง `WORDPRESS_NEWS_ENABLED=true` และ `CONTENT_REVALIDATE_SECONDS=900` ใน `/web/science/sci-api/.env` ไม่ต้องใช้รหัส WordPress ระบบจะตรวจข่าวเมื่อมีผู้เรียกหลังแคชหมดอายุ หากต้องการแสดงเฉพาะข่าวใน CMS ใหม่ให้ตั้ง `WORDPRESS_NEWS_ENABLED=false`

ก่อนสลับเว็บ ให้ทดสอบว่า PHP ติดต่อ HTTPS ไปยัง `science.psru.ac.th` ได้ และ Apache ยังส่ง `/wp-json/`, `/wp-content/uploads/` และลิงก์บทความเดิมรวมถึง `/news/<slug>/` ไปยัง WordPress ได้ แยกจาก `/news/` และ `/news/detail/` ของเว็บใหม่ หากวางโฟลเดอร์ news ทับเส้นทางเดิมให้ตรวจ routing กับ IT ก่อน ห้ามเขียนทับกฎ WordPress อัตโนมัติ ตรวจผลที่ `/sci-api/api/v1/news` โดยดู checkedAt, message และลองเปิดรูปกับบทความจริง กรณีขัดข้องดู WordPress news unavailable ใน Laravel log

อัปเดต 15 ธันวาคม 2569 ตามคำสั่งเปลี่ยนเป็น **Next.js static frontend + Laravel 12/PHP API + MySQL** หลังตรวจ `E:/PSRU-ETMS/docs/DEPLOYMENT-SCIENCE-PSRU.md`, `frontend/next.config.ts` และ `scripts/prepare-cpanel-deploy.ps1` ของ ETMS แล้ว วิธีปัจจุบันไม่ใช้ Application Manager, Passenger หรือ app.js บนเซิร์ฟเวอร์ คู่มือ Standalone เก่าเก็บใน [docs/DEPLOYMENT-STANDALONE.md](docs/DEPLOYMENT-STANDALONE.md)

## ผังอัปโหลด

| ในแพ็กเกจ | ปลายทางบน cPanel | หน้าที่ |
|---|---|---|
| `website/` **เฉพาะเนื้อหาภายใน** | `/web/science/public_html/` เมื่ออนุมัติสลับเว็บ | หน้าเว็บ static รวม admin UI, รูป, เอกสาร, `_next` |
| `sci-api/` | `/web/science/sci-api/` | Laravel + vendor อยู่นอก public_html |
| `public-sci-api/` **เฉพาะเนื้อหาภายใน** | `/web/science/public_html/sci-api/` | index.php และ .htaccess ของ API |
| `.env.example` | คัดลอกเป็น `/web/science/sci-api/.env` | ตั้งค่า PHP/API เฉพาะเซิร์ฟเวอร์ |
| `database-initial.sql` | phpMyAdmin → เลือกฐาน **ใหม่ว่าง** → Import | schema + ข้อมูลสาธารณะเริ่มต้น ไม่มีบัญชี/รหัสผ่านเริ่มต้น |

ห้าม Extract ZIP ทั้งก้อนลง public_html เพราะจะเปิดเผย backend หรือ SQL ให้ดาวน์โหลด อัป ZIP ไป Home/โฟลเดอร์ชั่วคราวนอก public_html แล้ว Extract และย้ายแต่ละส่วนตามตาราง ไม่ย้าย WordPress/ETMS อัตโนมัติ ไม่ทับ `.htaccess` เดิมโดยยังไม่ได้ตรวจ routing

## 1. สิ่งที่โฮสต์ต้องมี

PHP **8.2+** (ทดสอบ local8.3.37; ETMS แนะนำ8.3), extensions `pdo_mysql`, `mbstring`, `fileinfo`, `gd` ที่รองรับ WebP, `openssl`, `curl`, `dom`, `xml`, `ctype`, `tokenizer`, `session` และพื้นที่ storage เขียนได้ ใช้ MySQL ของ cPanel พร้อม user ที่มีสิทธิ์ในฐานนั้น ไม่ต้องมี Node/npm/composer บนเซิร์ฟเวอร์

ไม่จำเป็นต้องยืนยันเวอร์ชัน Node ของ Passenger สำหรับวิธีนี้ แต่ต้องตรวจ PHP/ส่วนขยาย/MySQL ของโฮสต์จริงก่อนเปิดบริการ ยังไม่ถือว่า ETMS deploy ได้คือการยืนยัน PHP extensions หรือสิทธิ์ทุกอย่างของ SCI API ใหม่

## 2. สร้างแพ็กเกจบนเครื่องตนเอง

สำหรับ Windows ที่มี XAMPP ใช้ค่าด้านล่างใน PowerShell ที่รากโปรเจกต์ก่อนรันคำสั่งสร้าง ZIP ตรวจว่า PHP CLI เปิด gd พร้อม WebP, zip และ pdo_sqlite แล้ว หาก php.exe โหลด gd อยู่แล้ว ไม่ต้องเปิด TEST_LOAD_GD ซ้ำ ตรวจว่า python เป็น Python 3 ที่ติดตั้งจริง หากใช้เพียง Windows Store alias ให้ใช้วิธี GitHub Actions ข้างล่างหรือระบุพาธ python.exe จริงใน PYTHON

```powershell
$env:PHP_BINARY = 'C:\xampp\php\php.exe'
$env:COMPOSER_PHAR = (Resolve-Path '.tools\composer.phar').Path
$env:TEST_BROWSER = 'msedge'
& $env:PHP_BINARY -m
python --version
& $env:PHP_BINARY $env:COMPOSER_PHAR install --working-dir=backend
```

คำสั่งแพ็กสร้างโฟลเดอร์ deploy/science-psru ใหม่ทุกครั้ง ให้เก็บไฟล์ส่วนตัวและไฟล์ตั้งค่าจริงแยกจากโฟลเดอร์นี้

ใช้ Node22.13+, npm, Python3, PHP8.2+/Composer2 และ Playwright browser ในเครื่องพัฒนา เครื่องนี้เตรียม PHP/Composer แบบ portable ไว้ใน `.tools/` ซึ่งไม่รวมใน Git/ZIP ถ้าเครื่องอื่นไม่มี PHP ให้ติดตั้งเอง หรือบน Windows รัน `python scripts/bootstrap-php-tools.py` เพื่อดาวน์โหลดจากแหล่งทางการพร้อมตรวจ checksum โดยไม่เปลี่ยน PHP ทั้งระบบ

```powershell
npm ci
# คัดลอกครั้งแรกเท่านั้น ไม่ทับไฟล์เดิม:
Copy-Item .env.example frontend/.env.production.local
# ติดตั้ง Laravel dependencies ในเครื่อง:
# ใช้ php/composer ที่ติดตั้งเอง หรือ .tools/php/php.exe กับ .tools/composer.phar
composer install --working-dir=backend
npx playwright install chromium
npm run deploy:zip
# หรือเรียกแบบเดียวกับ ETMS:
.\scripts\prepare-cpanel-deploy.ps1
```

คำสั่ง deploy:zip รัน static build → PHP tests → browser CMS/CSRF/news/media/content/responsive → ติดตั้ง vendor แบบ no-dev ลง staging → สร้าง SQL/README-UPLOAD → ตรวจ ZIP ผลคือ **`dist/sci-website-v2.zip`** พร้อม checksum และโฟลเดอร์ **`deploy/science-psru/`** ไม่ต้อง npm install/build บนโฮสต์ ค่า defaultทดสอบเป็น noindex; ตั้ง `SITE_INDEXABLE=true` ที่ frontend env เมื่อได้รับอนุมัติโดเมน/เนื้อหาแล้ว และสร้าง ZIP ใหม่

ถ้าใช้ portable tools ให้แทนคำสั่ง `composer install` ในตัวอย่างด้วย `\.tools\php\php.exe` โดยใช้พาธสัมพัทธ์ที่ถูกต้องดังนี้:

```powershell
.\.tools\php\php.exe .\.tools\composer.phar install --working-dir=backend
```

ถ้าใช้ portable tools บน Windows สามารถตั้ง `PHP_BINARY=E:\sci-psru\.tools\php\php.exe` และ `COMPOSER_PHAR=E:\sci-psru\.tools\composer.phar` ได้ ถ้าไม่มี Chromium แต่มี Chrome สคริปต์แพ็กบน Windows จะใช้ Chrome ที่ติดตั้งอยู่ให้; override ผ่าน TEST_BROWSER ได้

ทาง GitHub: push โค้ดที่ตรวจแล้ว → Actions → **Build cPanel PHP ZIP → Run workflow** → ดาวน์โหลด artifact → แตก artifact บนเครื่อง จะได้ sci-website-v2.zip ภายใน ไม่ต้องใส่รหัส cPanel/DB/token ใน GitHub ไม่มี automatic deploy

## 3. env ใส่อะไรตรงไหน

### Frontend — ตั้งก่อน build ใน `frontend/.env.production.local`

```dotenv
NEXT_PUBLIC_CMS_API_URL=/sci-api/api/v1
SITE_URL=https://science.psru.ac.th
SITE_INDEXABLE=false
```

ทั้งสามเป็นค่าที่ใช้สร้าง static files เมื่อเปลี่ยน URL API/โดเมน/indexing ต้อง build ใหม่ **ห้ามใส่ DB password, APP_KEY หรือ token ใน NEXT_PUBLIC_** ค่า API ใช้ same-origin เพื่อให้ session/CSRF ทำงานโดยไม่เปิด CORS

### Backend — File Manager แก้ `/web/science/sci-api/.env`

ใช้ `backend/.env.example` หรือ `.env.example` ที่อยู่ข้าง README-UPLOAD ในแพ็กเกจ **ไม่ใช่ `.env.example` ที่ราก source ซึ่งเป็น frontend template**

```dotenv
APP_NAME="SCI PSRU Website"
APP_ENV=production
APP_KEY=base64:ค่าที่สร้างจากเครื่องตนเอง
APP_DEBUG=false
APP_URL=https://science.psru.ac.th/sci-api
FRONTEND_URL=https://science.psru.ac.th
CMS_PUBLIC_PREFIX=/sci-api
CMS_DATABASE_ADMIN=false
CMS_ADMIN_PASSWORD_HASH='ค่า bcrypt ที่สร้างเอง'
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ชื่อฐานเต็มที่สร้างใน cPanel
DB_USERNAME=ชื่อผู้ใช้ฐานเต็มที่สร้างใน cPanel
DB_PASSWORD="รหัสผ่านฐานจริง"
SESSION_DRIVER=file
SESSION_LIFETIME=480
SESSION_COOKIE=sci_faculty_session
SESSION_SECURE_COOKIE=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax
CACHE_STORE=file
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=local
LOG_CHANNEL=single
LOG_LEVEL=error
FACEBOOK_AUTO_SYNC=false
```

DB_HOST ให้ใช้ค่าที่ผู้ดูแลแจ้ง ถ้าผู้ให้บริการกำหนด localhost หรือ remote host อย่าเดาเปลี่ยนเอง ชื่อฐาน/user มักมี prefixบัญชี cPanel ให้คัดลอกชื่อเต็มจากหน้า MySQL Databases

**สร้าง APP_KEY และรหัสผู้ดูแลในเครื่องตนเอง**:

```powershell
.\scripts\generate-php-env.ps1
```

สคริปต์รับรหัสผ่านแบบซ่อนและบันทึก `data/private/sci-api.env` (ไม่อยู่ใน Git/ZIP) เติม DB credentials ในไฟล์นี้แล้วอัปโหลดเป็น `/web/science/sci-api/.env` เก็บสำรอง APP_KEY อย่างปลอดภัย ตั้งไฟล์600และให้บัญชี PHP อ่านได้ ไม่เปลี่ยน APP_KEY ทุกครั้งที่อัปเดตเว็บ และ **ไม่ใช้ CMS_ADMIN_HASH แบบ scrypt ของ Node แทน bcrypt ของ PHP** ผู้ดูแลต้องตั้งรหัส PHP ใหม่หนึ่งครั้ง ไม่ย้าย session เดิม

รหัสผ่าน PHP ต้องอย่างน้อย14ตัวอักษรและไม่เกิน72ไบต์ UTF-8 ตามขอบเขต bcrypt (อักษรไทยใช้หลายไบต์) ระบบปฏิเสธค่าที่ยาวเกินเพื่อไม่ให้ถูกตัดเงียบ

env อยู่ใน Laravel directory นอก public_html ดังนั้น **ไม่ต้องตั้ง Environment Variables ของ Application Manager** สำหรับวิธีนี้ หากเคยมี bootstrap/cache/config.php จากการติดตั้งอื่น ให้ลบเฉพาะ config cache ของแอปนี้ก่อนเริ่มใช้ env ใหม่; แพ็กเกจที่สร้างให้ไม่มี cacheดังกล่าว

## 4. ฐานข้อมูล — ติดตั้งใหม่หรือย้ายข้อมูลเดิม

### เริ่มต้นใหม่

ใน cPanel → MySQL Databases สร้างฐานใหม่/user แล้วเพิ่ม user ให้ฐานนั้น → phpMyAdmin เลือกฐาน → Import `database-initial.sql` หนึ่งครั้ง มี schema+ข้อมูลคณะ/หลักสูตร/บุคลากร/บริการที่ตรวจไว้ แต่ **ไม่มีข่าวจาก SQLite เดิม** ไม่ต้องรัน artisan migrate/seed บนเซิร์ฟเวอร์ ไม่ importทับฐาน ETMS/WordPress

### ย้าย CMS เดิมพร้อมข่าวร่าง รูป และประวัติ

จากเครื่องที่มี SQLite เดิม รันโดยระบุไฟล์ที่ต้องการชัดเจน:

```powershell
npm run cms:export-php -- --database data/faculty.sqlite
```

ผลส่วนตัวอยู่ `data/exports/php-migration-.../` มี `migration.sql` และ `media/` ให้นำ migration.sql เข้าฐาน MySQL **ใหม่ว่างแทน database-initial.sql** แล้วอัปโหลดไฟล์ใน media/ ไป `/web/science/sci-api/storage/app/private/media/` ไฟล์นี้มีข่าวร่างและประวัติ ห้ามวางใน public_html/ส่งไปกับ deployment ZIP ไม่ย้ายรหัสผ่าน/session/login attempts และไม่เปลี่ยน SQLite ต้นฉบับ

สำรอง SQLite เดิมและเทียบจำนวนข่าวตามสถานะ/หมวด/รูป/บุคลากร/ประวัติก่อนสลับ DB จริง ไม่รวมข้อมูลจากฐานเก่าและใหม่อัตโนมัติ เพราะอาจทับงานที่แก้ไขแล้ว

## 5. อัปโหลดโดยไม่กระทบ WordPress

1. สำรองไฟล์ WordPress/ฐานเดิม/กฎ routing ที่กู้คืนได้ก่อน
2. ใน File Manager ไป Home `/web/science` อัป ZIP → Extract นอก public_html
3. ย้าย `sci-api/` ไป `/web/science/sci-api`; ย้ายเนื้อหา `public-sci-api/` ไป `public_html/sci-api`
4. ตั้ง env และ import SQL ตามข้อ3–4 ให้ storage/ และ bootstrap/cache/ เขียนได้โดยบัญชี PHP ไม่ใช้ chmod777
5. ทดสอบ PHP API ก่อน: `https://science.psru.ac.th/sci-api/api/v1/health` ต้องได้ HTTP200 พร้อม status/database=ok และ `/site` ต้องได้ JSONข้อมูลสาธารณะ
6. ทดสอบ frontend บนโดเมนทดสอบแยกที่ root path `/` พร้อม API same-origin ก่อน หากใช้โฟลเดอร์ย่อยต้องเพิ่ม basePath และ build ใหม่ ไม่ถือว่าลากลง `/preview` แล้วใช้ได้ทันที
7. เมื่อตรวจครบและอนุมัติแล้วจึงให้ IT วาง static frontend ที่ root และ **merge .htaccess** เพื่อคง WordPress login/API/uploads/permalinks, ETMS และ sci-api ให้เข้าถึงได้ ห้ามอัป website/.htaccess ทับ WordPress เดิมโดยตรง

รุ่นนี้ไม่ใช้ SSR บนเซิร์ฟเวอร์ หน้าเป็น static shell/สำเนาสาธารณะเริ่มต้น แล้วโหลดข้อมูลที่เปลี่ยนได้จาก PHP API ใน browser ข่าวที่เพิ่มใหม่อ่านได้ผ่าน `/news/detail/?id=...` โดยไม่ rebuild เส้นทางเดิม `/news/123` มี redirect ที่ต้อง mergeในกฎ Apache หากต้องรักษา PHP/WordPress URLs เก่า ให้ IT ตรวจลำดับ RewriteRule ก่อนสลับ

ข้อจำกัดของ static detail: HTML shell ตอบ200และโหลดเนื้อหาผ่าน API; ข่าวที่ไม่พบ/ถอนแล้ว APIตอบ404และ UIแสดงไม่พบข่าว จึงไม่มี HTTP404/metadataเฉพาะข่าวจาก SSR เหมือน Node profile ต้องประเมินผลต่อ SEO ก่อนย้าย production

## 6. ตรวจหลังอัปโหลด / error log

| ตรวจ | URL/ผลที่ต้องได้ |
|---|---|
| DB/API health | `/sci-api/api/v1/health` → status=ok, database=ok |
| Public data | `/sci-api/api/v1/site` → JSON ไม่มีรหัสผ่าน/token/ข่าวร่าง |
| Login/logout | `/admin/` บน HTTPS; session cookie HttpOnly/Secure และ CSRF ป้องกัน POST |
| ข่าว | ร่างไม่เปิดสาธารณะ → เผยแพร่ค้นได้ → ถอนข่าวและรูปได้404 |
| ข้อมูลอื่น | แก้บริการ/ชื่อบุคลากร/รูป/เนื้อหาคณะ แล้ว refresh หน้าสาธารณะเห็นผล |
| assets | `_next`, รูป, PDF, ฟอนต์ไทย และ mobile menu |
| ระบบเดิม | wp-admin, wp-json, uploads, URLs เก่า และ ETMS ตาม routing ที่เก็บไว้ |

API500 ดู `/web/science/sci-api/storage/logs/laravel.log` ใน File Manager และ cPanel Errors ห้ามส่ง env/token/log ที่มีข้อมูลส่วนตัวโดยไม่ปิดบัง; APP_DEBUG ต้อง false API404 ให้ตรวจ index.php/.htaccess/RewriteBase และ PHP document root ไม่ใช่แก้ Passenger; Login419 ให้ตรวจ cookie HTTPS/pathและAPIsame-origin; Upload422 ให้ตรวจชนิดไฟล์ขนาด≤4MB/24MP และ alt text; ถ้า PHP memoryต่ำให้ IT ปรับให้เหมาะกับ GD (แนะนำ256MB)

Health ไม่แสดง paths/secrets และไม่ยืนยัน API ภายนอก ถ้า research/TQF ใช้ไม่ได้ หน้าแสดง unavailable พร้อมลิงก์ต้นทาง ไม่สร้างผลงานหรือเอกสารสมมติ TQF ยังปิดรายการ non-empty ที่ไม่มี contract ยืนยัน

## 7. Facebook อัตโนมัติ / Cron Jobs

เริ่มด้วย FACEBOOK_AUTO_SYNC=false หากเจ้าของ Page ยืนยัน token/permissions/API contract แล้ว ค่อยตั้ง `FACEBOOK_PAGE_ID`, `FACEBOOK_PAGE_ACCESS_TOKEN`, `FACEBOOK_GRAPH_VERSION` ใน backend/.env พร้อม auto_sync=true ตั้ง Cron Jobs ของ cPanel:

```cron
* * * * * cd /web/science/sci-api && /usr/local/bin/php artisan schedule:run >> /dev/null 2>&1
```

เลือก PHP CLI ที่โฮสต์ยืนยัน ใน cPanel เลือกความถี่ทุกนาทีแล้วใส่เฉพาะคำสั่งตั้งแต่ cd เป็นต้นไปในช่อง Command ตัวจัดตารางทำงานทุกนาทีและเว้นอย่างน้อย 120 วินาทีระหว่างการซิงก์อัตโนมัติ มี lock ป้องกันงานซ้อน หน้าเว็บตรวจรายการทุก 60 วินาทีขณะที่เปิดแท็บ กดดึงโพสต์ทันทีจากแอดมินได้เมื่อมี token หาก API ล้มเหลวจะคงข้อมูลรอบก่อน หากตอบสำเร็จแต่ไม่มีโพสต์สาธารณะจะนำรายการเดิมออกจากหน้าเว็บ

## 8. Update และ Rollback

เก็บ ZIP/SQL/env/private media ของรุ่นที่กู้คืนได้ ก่อนอัปเดตสำรอง MySQL ผ่าน phpMyAdmin/cPanel Backup และ `sci-api/storage/app/private` พร้อม env

สร้าง ZIP ใหม่ แล้วแตกไป staging นอก public_html ตรวจ checksum/ไฟล์และทดสอบก่อนสลับ รักษา `.env`, storage/, ฐาน MySQL และข้อมูลใหม่ไว้ **ห้าม import database-initial.sql ซ้ำขณะ update** การเปลี่ยน schema รุ่นต่อไปต้องมี migration SQL แยกที่ตรวจแล้ว

Rollback code โดยคืน static files/backend/vendor รุ่นเก่าและกฎ routing เดิม โดยยังใช้ DB/media ล่าสุดที่เข้ากันได้ ห้าม restore DBเก่าทับข้อมูลใหม่อัตโนมัติ ถ้าต้อง rollback schema ให้ตรวจบนสำเนาก่อน ไม่มี destructive migration หรือ live deploy อัตโนมัติในงานนี้

## หลักฐาน/ข้อจำกัด

ทดสอบ localPHP8.3 + SQLite สำหรับ integration tests, static build และ Chrome browser flows; MySQL schemaสร้างสำหรับ phpMyAdmin แต่ยังไม่ได้รันทดสอบกับ MySQL/Apache/cPanelจริง ผลละเอียดใน docs/QA.md ผู้ใช้ยังต้องยืนยันPHPextensions, DBcredentials และroutingกับผู้ดูแลก่อนขึ้นจริง ไม่มีการเปลี่ยนไฟล์ ETMS หรือ WordPress production ในงานนี้

อ้างอิง: [Laravel deployment/PHP requirements](https://laravel.com/docs/12.x/deployment), [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports), และ source ETMS ที่ผู้ใช้ให้ตรวจ
