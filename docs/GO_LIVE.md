# ตรวจรับก่อนเปิดเว็บไซต์

ใช้ [คู่มือ Deploy ชุด PHP และ MySQL](../DEPLOYMENT.md) ข้อ A–D และ 5–8 สำหรับระบบปัจจุบัน

## ประวัติสถานะขึ้นเว็บโดยเก็บ WordPress — 14 ธันวาคม 2569

## ทำแล้ว

- ใช้ cPanel Meridian AI App Hosting สร้างแอป `v2` แยกจาก WordPress เดิม บน Node 22 / npm / production run mode ไม่มีฐานข้อมูลใหม่
- Source ZIP ที่ส่ง: `sci-psru-v2-web-apps.zip`, SHA256 `4f1e03fa54a37350c45b3846ada346e314267fbd66790b3eb58fcd92a80f0bcd` (เอกสารอาจอัปเดตหลังส่ง ZIP)
- โฮสต์ติดตั้ง dependencies และ build จนแสดง Node.js **Running**; ไม่ได้ผูก Node ทับโดเมนหลัก
- ตรวจ HTTP โดยบังคับ resolve เฉพาะ curl ให้ `v2.science.psru.ac.th:80` ไป `58.64.45.45` ได้ 200 ที่ `/`, `/news`, `/programs`, `/about/board`, `/downloads`, `/images/faculty-logo.png`, `/robots.txt` และหน้าแรกมี `X-Robots-Tag: noindex, nofollow`
- เปิด AutoSSL สำหรับ v2 แล้ว แต่ใบรับรองใน UI ยังเป็น self-signed ไม่อ้างว่า HTTPS ผ่าน และไม่ข้าม certificate validation
- ตรวจในเครื่อง: lint ไม่มี error (2 warnings รวมสำเนา artifacts), typecheck, unit 58/58 และ production build ผ่าน

## ตัวกั้นจริง

cPanel มี A record ของ v2 → 58.64.45.45 แล้ว แต่ public DNS และ authoritative `pibul1.psru.ac.th` ตอบว่าไม่มีชื่อ v2; query ไป dns51.cloudns.net timeout ไม่อ้างว่าได้คำตอบจากทุก nameserver

NS ที่ resolve ได้ของ psru.ac.th: pibul1.psru.ac.th และ dns51–54.cloudns.net โซนสาธารณะนี้แยกจาก record ที่ cPanel สร้าง จึงยังเปิด URL v2 ตามปกติไม่ได้และยังไม่มี trusted SSL ที่ตรวจผ่าน

## งานที่ผู้ดูแล DNS ต้องทำ

เพิ่มใน authoritative zone ของ psru.ac.th (หรือ zone ที่ได้รับ delegation จริง):

| ชื่อเต็ม | ประเภท | ค่า |
|---|---|---|
| v2.science.psru.ac.th | A | 58.64.45.45 |

ถ้า UI ใช้ชื่อ relative ใน zone psru.ac.th ให้ใช้ `v2.science`; ถ้าเป็น zone science.psru.ac.th ที่ได้รับ delegation แล้วจึงใช้ `v2` ไม่เปลี่ยน NS ทั้งมหาวิทยาลัย และไม่แก้ A record ของ science.psru.ac.th

เมื่อ public DNS ตอบถูก ให้ Run AutoSSL เฉพาะโดเมน v2 และตรวจ HTTPS จริงโดยไม่ ignore certificate errors ก่อนทดสอบเบราว์เซอร์

## การสลับโดเมนหลัก

คง WordPress ที่ `/web/science/public_html` พร้อมฐานข้อมูลเดิม และสำรองไฟล์+DB ที่กู้คืนได้ก่อนแก้ routing

ให้ผู้ดูแลเว็บเซิร์ฟเวอร์ตรวจ reverse proxy แบบเจาะจงจากโดเมนหลักไปแอป v2 โดยรักษา PHP ไว้ โหมด Web Apps มาตรฐานสลับทั้ง domain เป็น proxy และไม่เสิร์ฟ document root ควบคู่โดยอัตโนมัติ จึงยังไม่ใช้ปุ่ม deploy ทับโดเมนหลัก

| เส้นทาง | ผู้รับคำขอ |
|---|---|
| `/` เมื่อไม่ใช่ legacy WordPress query | Next |
| `/news`, `/programs` และรายละเอียด, `/research`, `/services`, `/personnel` | Next |
| `/about/history`, `/about/vision`, `/about/structure`, `/about/symbol`, `/about/board` | Next |
| `/public-information`, `/downloads`, `/contact`, `/publications`, `/learning-media`, `/gallery` และรายละเอียด, `/accessibility` | Next |
| `/_next/`, local `/images/`, `/files/`, `/robots.txt`, `/sitemap.xml` | Next (ตรวจการชนไฟล์เดิมก่อน) |
| `/wp-admin/`, `/wp-login.php`, `/wp-json/`, `/wp-content/`, `/wp-includes/`, PHP และ permalink/query WordPress เดิม | WordPress เดิม |
| ETMS และระบบอื่นที่พบในโฮสต์ | ตรวจเส้นทางจริงและคงเจ้าของเดิม |

ตรวจ `?p=`, `?page_id=`, `?rest_route=`, preview และ query editorial เดิมก่อน proxy หน้าแรก ต้องไม่มี fetch loop ข่าวกลับเข้า Next, ไม่สร้าง proxy ที่รับ upstream URL จากผู้ใช้ และไม่ลดการตรวจ TLS เพื่อให้ proxy ผ่าน

เก็บ configuration เดิมเพื่อ rollback จากนั้นตรวจเมนู, search/filter, JS/CSS/fonts, ภาพ, เอกสาร, ข่าว/API, login/logout/media ของ WordPress, ETMS และ URLs เก่าที่แชร์ไว้ เมื่อทุกอย่างผ่านจึงตั้ง `SITE_URL=https://science.psru.ac.th` / `SITE_INDEXABLE=true` และ rebuild แอปสำหรับโดเมนหลัก

อ้างอิง: https://docs.cpanel.net/knowledge-base/cpanel-product/how-domains-serve-content/ และ docs/CPANEL.md
