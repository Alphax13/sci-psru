# Phase4 — Research & Innovation

ผู้ใช้สั่งเฟสถัดไปหลังCurriculumExplorer จึงทำPhase4ตามAGENTS.md. ตรวจrepository/routes/adapters/config/testsแล้ว ยังไม่มี/research และgetResearchเดิมเป็นข่าวWordPresscategory7เท่านั้น ไม่ใช่ฐานข้อมูลผลงาน

ตรวจpublicGET13ธันวาคม2569: พอร์ทัลที่footerเว็บคณะอ้างอิง https://sci-tech-research-portal.vercel.app/ และ /research ได้200; หน้า/researchมีGETformจริง q/year/index และpaginationpage; publicdetailมีmetadataการเผยแพร่. ไม่พบpublicresearchJSONAPIที่มีสัญญาชัดเจน จึงไม่เดาendpoint. ไม่เรียกapi/teachersหรือadmin/login ไม่คัดstudentnames/proposals/contacts/filesจากหน้ารายละเอียด

ทำread-onlypublicHTMLadapterสำหรับเฉพาะtitle/year/source-index-label/journal/originaldetailURLที่แสดงในlistcards. ParseHTMLด้วยhtmlparser2; ประกอบเฉพาะSSRstreamfragmentsแบบdeclarativeDOMmoves ไม่executeJS/Reactpayload. ตรวจschema,sourceorigin,path,querybounds,timeout/cache,maxresponsesize และfailclosedถ้าHTMLcontractเปลี่ยน

ขอบเขตUI: /research ค้นชื่อ/วารสาร กรองปีค.ศ.และฐานข้อมูล/ประเภทจากตัวเลือกต้นทาง แบ่งหน้าจากlinksจริง อ่านรายละเอียดต้นทาง; ข่าววิจัยจากWPแยกชื่อและadapterชัดเจน. ไม่แสดงpublication/project/fundingmetrics และไม่อ้างว่าindexlabelคืออันดับปัจจุบันที่รับรองแล้ว

ไฟล์แผน: features/research query+publicHTMLparser+components, researchadapter/types/config; app/research page/layout/loading/CSS; เชื่อมhome/nav/footer/sitemap; tests+README/INTEGRATION/ROADMAP/QA. ไม่มีdeployหรือการเปลี่ยนliveportal

Publicvisibilityตรวจแล้วโดยไม่auth ยังต้องเจ้าของยืนยันreusepermission/trafficload/HTMLcontractหรือให้APIทางการก่อนproduction. ถ้าไม่สามารถอ่านได้ให้แสดงunavailableพร้อมต้นทาง ไม่แปลงข่าวให้กลายเป็นผลงานวิจัยสมมติ
