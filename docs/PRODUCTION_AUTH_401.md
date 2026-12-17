# SCI PSRU V2 • ตรวจ POST login 401 ผ่าน cPanel

## ข้อสรุปจากไฟล์ในเครื่อง

- health ตรวจฐานและ baseline จึงผ่านได้แม้ไม่มีแถว admin_hash หรือใช้ ENV คนละชุดกับที่คาด
- backend ในเครื่องเลือกฐานข้อมูล ส่วน .env.example ในชุดติดตั้งเลือก ENV ค่าเริ่มต้นเมื่อไม่กำหนด CMS_DATABASE_ADMIN คือ false ตรวจโหมดที่ Laravel ใช้จริงก่อนเสมอ การเปรียบเทียบแฮชจากแหล่งที่ไม่ได้ใช้งานบอกผลล็อกอินไม่ได้
- SQL สำรองในเครื่องมี admin_hash แบบ bcrypt 60 ไบต์ ส่วน database-initial.sql มี baseline อย่างเดียวสำหรับการตั้งค่าดังกล่าว ห้ามนำเข้า SQL ทั้งสองไฟล์เพื่อแก้ 401
- เทียบ dist/sci-website-v2.zip กับ staging และชุดที่แตกไว้แล้ว ไฟล์ routes/web.php, config/faculty.php, bootstrap/app.php, composer.lock และ vendor/composer/platform_check.php ตรงกับ backend เมื่อเทียบโดยละความต่างของตัวจบบรรทัด ตัวตรวจ PHP กำหนดขั้นต่ำ 80200 ส่วน Controller ต่างเฉพาะการแก้ auth และ import ที่เกี่ยวข้อง ZIP เดิมไม่มี .env หรือ bootstrap/cache/config.php และยังไม่มีแพตช์นี้
- public-sci-api/index.php ใน ZIP ตรงกับ staging ใช้ dirname(__DIR__,2) จาก /web/science/public_html/sci-api ได้ /web/science แล้วโหลด sci-api/vendor/autoload.php และ sci-api/bootstrap/app.php ฐาน Laravel จึงเป็น /web/science/sci-api โดยปกติอ่าน .env ที่นี่ ตรวจ symlink, document root และ ENV ที่โฮสต์กำหนดทับถ้ามี
- ฟอร์มใช้ FormData คีย์ password โดย Laravel ยกเว้น password จาก TrimStrings แพตช์ตรวจสตริงที่ผ่าน validation โดยตรง ไม่ตัดช่องว่างหรือเปลี่ยน Unicode ของรหัสผ่าน ปฏิเสธ NUL และค่าที่ยาวเกิน 72 ไบต์ ตัดเฉพาะ space/tab/CR/LF ที่ขอบแฮชในหน่วยความจำ ไม่เขียนกลับฐานหรือ ENV และไม่ลองอีกแหล่งเมื่อยืนยันไม่ได้
- ทดสอบด้วยข้อมูลจำลองและ SQLite ในหน่วยความจำ PHP 8.2.36, 8.3.37, 8.5.13 ผ่านรุ่นละ 13 tests / 117 assertions รวมกรณี bcrypt ใน Dotenv แบบไม่มีอัญประกาศ แบบเดี่ยว และแบบคู่ ทดสอบ HTTP ผ่าน Laravel test runner ส่วน CSRF จริงและ PHP-FPM ต้องทดสอบบนโฮสต์

## ก่อนอัปโหลด

1. File Manager เปิด Settings → Show Hidden Files ตรวจเส้นทางสองแห่งข้างต้น เทียบไฟล์ Controller บนโฮสต์กับต้นฉบับใน deploy/science-psru/sci-api/app/Http/Controllers หากมีการแก้ไขอื่นให้รวมเฉพาะ import Log, adminMode, adminHash, logVerification และ login เพื่อรักษางานเดิม
2. สำรอง Controller เดิมไว้ในพื้นที่ส่วนตัวนอก public_html และนอกโฟลเดอร์แอป จดเวลาแก้ไข ตรวจสิทธิ์ให้ผู้ใช้ PHP เขียน storage/logs และ storage/framework/sessions ได้ ห้ามเปิดสิทธิ์ 777
3. ตรวจ .env แบบอ่านอย่างเดียว ดูชื่อคีย์ซ้ำและ CMS_DATABASE_ADMIN ใช้ true สำหรับฐานหรือ false สำหรับ ENV รองรับ 1 และ 0 ด้วย ค่าอื่นที่ตีความไม่ได้จะปฏิเสธ ตรวจว่า CMS_ADMIN_PASSWORD_HASH อยู่บรรทัดเดียวเมื่อเลือก ENV อัญประกาศที่ใช้ครอบใน .env ไม่ใช่ส่วนของค่า ส่วน payload ในฐานต้องเป็นสตริงแฮชโดยตรง ห้ามส่งภาพหน้าจอหรือคัดลอกค่าลับลงแชต
4. ถ้าใช้ฐาน ให้เลือก science_wp_sci ใน phpMyAdmin แล้วรันเฉพาะคำสั่งอ่านนี้

```sql
SELECT COUNT(*) AS matched_rows,
       MIN(OCTET_LENGTH(payload)) AS min_bytes,
       MAX(OCTET_LENGTH(payload)) AS max_bytes
FROM science_wp_sci.faculty_settings
WHERE name = 'admin_hash';
```

คาดว่าได้ 1 แถวและ 60 ไบต์สำหรับ bcrypt ความยาวไม่ยืนยันความถูกต้องของค่า ถ้าไม่มีแถวหรือข้อมูลผิดรูปแบบ ให้หยุดเพื่อยืนยันแหล่งที่ผู้ดูแลต้องการใช้ก่อนแก้ข้อมูล ห้ามเปลี่ยนโหมดเพื่อลองรหัส ห้าม reset, migrate, seed หรือแตะตาราง WordPress และ ETMS

## ติดตั้งและทดสอบ

1. ใช้ dist/sci-auth-patch.zip แตกในโฟลเดอร์ชั่วคราวส่วนตัว มีไฟล์เดียว คัดลอกทับ /web/science/sci-api/app/Http/Controllers/FacultyController.php และรักษาเจ้าของกับสิทธิ์เดิม ไม่ต้องอัปโหลด frontend, public index, vendor, config, tests, SQL หรือ .env คง APP_KEY และ APP_DEBUG=false
2. เปิดหน้าต่างส่วนตัว ไปที่ https://science.psru.ac.th/admin/ เปิด Network ดูเฉพาะ method, path, status และเวลา ห้ามบันทึก HAR, request body, headers หรือ cookie ตรวจ GET /sci-api/api/v1/health ได้ 200 และ database=ok ส่วน GET /sci-api/api/v1/admin ก่อนเข้าใช้อาจได้ 401 ตามปกติ
3. ใช้ฟอร์มเดิม กรอกด้วยตนเองหนึ่งครั้ง ตรวจ GET /sci-api/api/v1/csrf สำเร็จและ POST /sci-api/api/v1/login ตามด้วย GET /sci-api/api/v1/admin ควรได้ 200 ทั้งคู่ รีเฟรชแล้วยังอยู่ในระบบ ออกจากระบบแล้วตรวจว่าเข้าหน้าข้อมูลส่วนตัวไม่ได้ ทดสอบค่าผิดหนึ่งครั้งควรได้ 401 ระวัง throttle 8 ครั้งต่อ 10 นาที
4. เปิด /web/science/sci-api/storage/logs/auth-diagnostics.log ใน File Manager เทียบเวลาและลำดับกับ POST ล่าสุด ดูเฉพาะเหตุการณ์ cms.login ช่อง hash_source, hash_present, hash_length, hash_algorithm, config_mode, password_verify ค่าแฮชวัดหลังตัดช่องว่างขอบ ผล false รวมกรณีไม่มีแฮชหรือไม่รู้จักอัลกอริทึมที่ข้ามการตรวจด้วย
5. ถ้า config_mode เป็น database ต้องได้ faculty_settings.admin_hash ถ้า env ต้องได้ CMS_ADMIN_PASSWORD_HASH ถ้า invalid หรือ none ให้ตรวจค่าโหมดจริง ค่าจากเซิร์ฟเวอร์ และ config cache ถ้า hash_present=false ให้ตรวจแหล่งที่เลือก หาก algorithm=unknown หรือความยาวผิด ให้ตรวจการตัดบรรทัด การครอบ JSON และการนำเข้าข้อมูล ห้ามแก้ข้อมูลจริงจนยืนยันสาเหตุ
6. ถ้า bcrypt ยาว 60 แต่ password_verify=false ให้ตรวจภาษาแป้นพิมพ์ ช่องว่างท้าย และ autofill แล้วเทียบแหล่งกับข้อก่อนหน้า หาก true แต่ POST ยังเป็น 401 ให้ตรวจเวลาว่าตรงคำขอและให้โฮสต์ตรวจ proxy/WAF ถ้า POST 200 แต่ GET admin 401 ให้ตรวจการส่ง session cookie หลัง regenerate, domain/path, HTTPS และการเขียน session file โดยไม่เปิดเผยค่า cookie
7. 419 ให้โหลดหน้าใหม่เพื่อรับ CSRF พร้อม session เดียวกัน 422 ให้ตรวจชนิดและจำนวนไบต์ 429 ให้รอตาม Retry-After กรณีเหล่านี้อาจไม่มีบันทึกการตรวจแฮช ถ้า 500 ให้ย้อนกลับทันทีและตรวจสิทธิ์หรือข้อผิดพลาด PHP อย่างเป็นส่วนตัว
8. ถ้า POST 401 ไม่มีบันทึก ตรวจว่าอัปโหลดถูก backend, สิทธิ์เขียน log และเวลาไฟล์ ตรวจ bootstrap/cache/config.php และ APP_CONFIG_CACHE ที่อาจกำหนดเอง การไม่มีไฟล์เริ่มต้นช่วยลดความเป็นไปได้ของ config cache เท่านั้น CACHE_STORE=file เป็นคนละส่วน ตรวจ MultiPHP INI Editor หากมีสิทธิ์ดู opcache.validate_timestamps และ opcache.revalidate_freq หากปิดตรวจเวลาไฟล์หรือยังใช้โค้ดเดิมหลังรอรอบตรวจ ให้โฮสต์ reload PHP-FPM pool ของโดเมน ไม่สร้าง phpinfo, debug route หรือไฟล์ล้าง cache สาธารณะ ไม่ลบ cache รวม
9. ย้อนกลับโดยคัดลอก Controller ที่สำรองไว้คืนตำแหน่งเดิม แล้วตรวจ OPcache และ health ซ้ำ แพตช์บันทึกทุกครั้งที่ถึงขั้นตรวจแฮช จัดรอบหมุนเวียนและจำกัดสิทธิ์ log หรือถอดเฉพาะการเรียก logVerification หลังจบการวิเคราะห์ตามขั้นตอนควบคุมรุ่น

## เอกสารประกอบ

- [Laravel configuration](https://laravel.com/docs/12.x/configuration)
- [PHP password_verify](https://www.php.net/manual/en/function.password-verify.php)
- [PHP bcrypt](https://www.php.net/manual/en/function.password-hash.php)
- [OPcache](https://www.php.net/manual/en/opcache.configuration.php)
