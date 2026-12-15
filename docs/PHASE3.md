# Phase3 — Curriculum Explorer

ขอบเขตตามคำสั่งผู้ใช้: สร้าง /programs และ /programs/[slug] พร้อมค้นหา/กรองระดับ อธิบายหลักสูตร แนวทางอาชีพ เอกสาร และทางเข้าตรวจการรับสมัครบนแหล่งข้อมูลที่ยืนยันได้ ไม่deploy

ตรวจซ้ำ13ธันวาคม2569: หน้า https://science.psru.ac.th/program/ มีรายชื่อ/ปีล่าสุดและprogramLinks เดิม; /courses-offered/ มีชื่อซ้ำ/รายการเก่า จึงไม่ใช้ตัดสินสถานะปัจจุบัน. เก็บsnapshotรายชื่อเดิมและตรวจจับคู่กับเอกสารที่ลิงก์จากต้นทาง ไม่ตั้งAPIหลักสูตรขึ้นเอง

อ่านpublicGoogleDriveviewerและdownloadURLที่ระบุอยู่ในviewer ได้PDFจริง10ไฟล์ผ่านGET200และmagicbytes%PDF- ไม่มีauth/การข้ามสิทธิ์. ตรวจชื่อ/ปีและใช้PyMuPDFอ่านส่วนปรัชญา/อาชีพ มีเลขหน้าPDFกำกับสรุปที่เขียนใหม่ ไม่คัดลอกเอกสารทั้งฉบับมาเผยแพร่

พบข้อขัดแย้ง: u12สาธารณสุขศาสตร์หน้าปกPDF1ระบุคหกรรมศาสตร์ แต่สารบัญPDF3และเนื้อหาสาธารณสุขศาสตร์ จึงไม่ใช้สรุปoverview/careersหรือแสดงปุ่มดาวน์โหลดPDFที่รับรองแล้ว จะแจ้งreview-requiredและให้เปิดแหล่งอ้างอิงได้. g1/g2ไม่มีdocumentlinkในชุดข้อมูล จึงไม่แต่งคำอธิบายหรืออาชีพ

แหล่งรับสมัคร: https://reg.psru.ac.th/ ย้ายด้วยmeta refreshไป /reg2027 ซึ่งมีลิงก์รับสมัคร https://smart-esd.psru.ac.th/Admission/Load_Admission1_home.php; ปลายทางเป็นdynamicportal ยังไม่พบสัญญาpubliccatalogueAPI/รายชื่อเปิดรับที่ยืนยันครบ จึงคงadmissionStatus=unknownทุกหลักสูตร ไม่สรุปว่าopened/closedตามปีหลักสูตร

ไฟล์แผน: features/programs model/query/components; ขยายadapter programs; config programdetailsและdocumentevidence; app/programs pages/layout/loading; เชื่อมhomepage/nav/footer; sitemap/metadata; unit/browser tests; README/INTEGRATION/ROADMAP/QA. ไม่แก้ข้อมูลข่าว/บริการที่นำออกแล้ว

ข้อมูลไม่ครบต้องระบุว่าไม่ทราบ และแสดงสถานะปีหลักสูตรคนละเรื่องกับปีรับสมัคร; รายชื่อมีฟิสิกส์ปี2570ที่ปรากฏในต้นทางแล้ว จึงแสดงเป็นปีหลักสูตร ไม่อ้างว่าเปิดรับสมัครในขณะนี้
