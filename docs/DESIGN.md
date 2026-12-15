# แนวทางภาพ Phase 1

ต้นแบบแนวทาง: [homepage-concept.png](design/homepage-concept.png) สร้างด้วย built-in Image Gen (ui-mockup) เพื่อกำหนด palette, navigation, navy/photo hero, quiet cards, research band, SMART services และ mobile continuation เท่านั้น ภาพแนวคิดไม่ใช้แทน UI หรือภาพคณะจริง

ข้อกำหนดผู้ใช้มีลำดับเหนือภาพแนวคิด: แก้ข้อความสมัครเรียนที่โมเดลเติมเป็น SCI SMART admission ให้เป็น “สมัครเรียน”; ใช้ตราจริงจาก WordPress; ตัด search และ language selector ที่ยังไม่มีระบบ; quick links ใช้หกรายการตาม AGENTS.md; แยก News → Programs → Research ตามลำดับที่กำหนด; ใช้ภาพบัณฑิตจริงแทนอาคารสมมติในแนวคิด; ไม่มีข่าวตัวอย่างหรือ metric

Design system: white #FFFFFF, navy #0B1930, gold #FFC629 (dark foreground), digital blue #2563EB, surface #F4F6FA, muted #526176. Max content 1280px; 8px base spacing; 12–16px card radius; no gradients/slider/autoplay. Thai Noto Sans Thai Variable and English Plus Jakarta Sans Variable served locally. Lucide outline SVG icons 1.7–2px. Hero photo uses object-fit cover without tint; caption has a navy background. News posters use object-fit contain to preserve announcement content.

Allowed above-fold copy: site/university identity, audience links, navigation labels from configuration, “สร้างอนาคตด้วยวิทยาศาสตร์และเทคโนโลยี”, supporting introductory copy, สมัครเรียน, สำรวจหลักสูตร, photo provenance/caption, six requested quick links. No statistical/academic outcome claims.

Implemented composition: utility → sticky header → static split hero → six quick links → news featured + two cards → curriculum search/filter → research band → six SMART portal links → admission CTA → about/contact → footer. At mobile sizes content stacks, quick links form three columns, program and service cards reduce to two/one column. Native dialog handles focus containment and Escape.

Visual QA ledger is recorded in QA.md after rendered inspection. Image generation brief: coordinated Thai university homepage concepts using the exact supplied headline/tokens and required section order; no invented data, metrics, seal or institutional claims. The generated building is deliberately replaced with source-verified photography.
## Visual refresh ตามคำขอปรับความสวยงาม

ปรับจาก hero สี navy เต็มพื้นที่เป็น editorial สีขาว หัวเรื่องขนาดใหญ่และเส้นเน้นสีทอง ภาพบัณฑิตจริงมีกรอบโค้งและ caption แยกออกจากภาพเพื่อไม่บังบุคคล แถบบริการด่วนเป็น panel ที่มีเงาบาง การ์ดข่าว/หลักสูตร/SMART เพิ่มขนาดข้อความและ visual hierarchy พร้อม hover/focus และ reduced-motion เดิม ไม่เพิ่มข้อมูลทางการหรือเปลี่ยน adapter

แนวคิดใหม่: [homepage-refresh-concept.png](design/homepage-refresh-concept.png) สร้างด้วย built-in Image Gen; brief ขอ white editorial hero, navy typography, gold underline, rounded landscape source-photo frame, six quick links, refined news/program/research/SMART cards และ mobile continuation. การใช้งานจริงคง utility bar, ตราจริง, nav ที่ใช้งานได้, supporting copy และข้อมูลจริงเดิม แทน placeholder/model-generated imagery ในแนวคิด ไม่มีภาพสมมติบนหน้าเว็บ

ไฟล์ home-refresh.css เป็น visual layer ต่อจาก globals.css โดยคง interaction และ content contracts เดิม. จุดตรวจภาพ: copy เดิม, white/navy/gold palette, headline hierarchy, image/caption framing, card radii/spacing และ mobile stacking. ไม่ใช้ gradient หรือ animation ต่อเนื่อง

## Phase2 News Center

ต้นแบบ [news-concept.png](design/news-concept.png) สร้างด้วยbuilt-inImageGen: briefหน้ารวมข่าวwhite/navy/gold, breadcrumb, h1, GETsearch, taxonomyfilters, grid3/2/1columns, originalarticlelinks, pagination, empty/error/mobile. ใช้designsystemและglobalheader/footerเดิมจริง

Allowedcopyในหน้านี้: ข่าวสารและกิจกรรม, ติดตามข่าว ประกาศ และความเคลื่อนไหวจากคณะ, ค้นหาข่าว/ค้นหา, labelsการกรอง/แบ่งหน้าและสถานะข้อมูล. ชื่อหมวด/ข่าว/วันที่/รูปมาจากAPIเท่านั้น จำนวนผลลัพธ์มาจากheadersเท่านั้น. ภาพconceptมีplaceholder/ข้อความและข้อมูลติดต่อที่โมเดลเติม ไม่ใช้ในเว็บไซต์จริง; คงตรา/ข้อมูลติดต่อเดิมที่มีแหล่งอ้างอิง ไม่เพิ่มfont-sizecontrol,languagecontrolหรือเมนูที่ไม่มีระบบ

คงheader/utility/admissionCTAเดิม; activeข่าวสารมีgoldunderline. Desktopnews3columns,tablet2,mobile1; posterใช้object-fitcontainเพื่อไม่ตัดประกาศ; ไม่มีheroimageใหม่. ชื่อข่าวและexcerptเป็นHTML-native/plaintext ไม่ใช้ภาพconceptเป็นUI. Source/currentquery/outageแสดงตามผลจริง ไม่มีloadingplaceholderคงอยู่เป็นข่าว

## Phase3 Curriculum Explorer

ต้นแบบ [programs-concept.png](design/programs-concept.png) สร้างด้วยbuilt-inImageGenจากbriefcatalogue+detail+mobileในdesignsystemเดิม: white/navy/gold/blue,NotoThai,Lucide,3/2/1cards,breadcrumb,search,levelchips,detailsectionsและfacts/CTA. ใช้ตราจริงเดิมแทนsealที่โมเดลสร้างในconcept ไม่เพิ่มsearch/languagecontrolsบนglobalheaderที่ไม่มีระบบ

Allowedcopy: ค้นพบเส้นทางที่เป็นคุณ,สำรวจข้อมูลหลักสูตรจากแหล่งทางการของคณะ,ค้นหา/กรองระดับ,เกี่ยวกับหลักสูตร,แนวทางอาชีพ,เอกสารหลักสูตร,สถานะรับสมัครรอยืนยัน,source/evidencenotes. ชื่อ/ปี/levelมาจากofficialsnapshot,overview/careersเฉพาะPDFที่ตรวจพร้อมเลขหน้า. ไม่เติมgenericcareerหรือclaimรับเข้า

Intentionaldeviations: ไม่มีgradients/accordionmobileจากภาพconceptเพื่อให้เนื้อหาอ่านได้ต่อเนื่องโดยไม่ต้องซ่อนข้อมูล; คงheader/footerเดิมที่ใช้งานได้; actualcontentแทนplaceholder; แสดงreview-requiredของu12และmissingของg1/g2ตามจริง; relatedเฉพาะรายการระดับเดียวกันที่มีอยู่จริงและไม่แสดงemptysection. PDFฉบับต้นทางเป็นlink ไม่ฝังเอกสารหรือภาพscreenแทนUI

## Phase4 Research & Innovation

Concept [research-concept.png](design/research-concept.png) ใช้built-inImageGenจากbriefsearchpage+mobile+empty/error: designsystemเดิมwhite/navy/gold/blue,NotoThai,Lucide,max1280,searchfilters,3/2/1publicationcards,sourcepanel,resourcesbandและWPnewsที่แยกชัดเจน. ไม่มีphotosหรือmetricsใหม่

คงglobalheader/utility/footerและตราจริงของแอป แทนheaderสีnavy/placeholderlogoในภาพconcept; ไม่เพิ่มlanguage/searchheadercontrolsที่ไม่มีระบบ. Nativecopyในpageใช้วิจัยและนวัตกรรม,สืบค้นผลงานจากพอร์ทัลสาธารณะของคณะ,ชื่อผลงาน/วารสาร,ปีค.ศ.,ฐานข้อมูล/ประเภท,รายละเอียดต้นทาง และsource/empty/unavailable labelsเท่านั้น. Title/year/journal/indexเป็นข้อมูลsource ไม่คัดauthor/studentหรือsummaryที่เดาเอง

Desktopsearchเป็นgrid,tabletลดcolumn,mobilefieldstack; cardsใช้icon/documenttypographyไม่มีภาพเหตุการณ์สมมติ; paginationใช้sourceactualpages. เนื้อหายาวwrapและเคารพreduced-motion. เทียบภาพconceptกับrenderและผลQAในQA.md

## Phase5 — Digital services

ใช้ built-in ImageGen สร้าง [services-concept.png](design/services-concept.png) ก่อน UI implementation จาก brief ใน PHASE5.md: white/navy/gold/blue, Noto Thai/Plus Jakarta, breadcrumb/heading, navy portal band, open directory5แถว, pale-gray TQF empty/unavailable และmobile. ไม่มีภาพที่สร้างเลียนแบบข้อมูลจริงหรือmetrics

Allowed first-viewport copy: เมนูเดิม, หน้าแรก, บริการดิจิทัล, เชื่อมต่อการทำงานผ่าน SCI SMART, SCI SMART, เข้าสู่พอร์ทัลด้วยบัญชีและสิทธิ์ของคุณ, เปิด SCI SMART, เลือกบริการ, ทุกบริการเปิดผ่านพอร์ทัล SCI SMART, ชื่อ/คำอธิบายบริการ5รายการที่กำหนดใน requirement. Downstream: เอกสาร TQF สาธารณะ, ยังไม่มีเอกสารสาธารณะ/ไม่สามารถโหลดเอกสารสาธารณะได้, คำอธิบายตามadapter, sourceและเวลาตรวจรูปแบบจริงเท่านั้น

Intentional deviations: ใช้globalheader/utility/footer/ตราทางการเดิมแทนtext-only headerที่generated; ใช้ArrowUpRightจากLucideเดิมแทนexternal-squarearrowในconcept; renderedicons Monitor/FileText/CalendarDays/FlaskConical/ListChecksคงmetaphorเดิม. ไม่ใช้วันที่สมมติในconcept; แสดงเวลาตรวจรูปแบบจริงพร้อมcache caveat. UIแสดงเฉพาะstateที่เกิดขึ้น ไม่วางemptyและerrorพร้อมกันตามboard. ไม่มีgradientที่อาจเกิดจากtextureในภาพ; navy/whiteเป็นสีsolidตามdesign tokens. ไม่ใช้rasterconceptเป็นUI

Typography: h1 clamp32–44px, h2directory28/25px, portal36/30px, rowheading19/18px, descriptions15/14px, source13px. Mobileband/CTAstackเต็มความกว้าง, listไม่เปลี่ยนลำดับ, noextraanimation. ผลเทียบconcept/renderและcopydiffอยู่QA.md

## Homepage color refresh — 14 ธันวาคม 2569

โจทย์: เพิ่มสีและบุคลิกแบบเว็บไซต์มหาวิทยาลัย ลดหน้าตา template โดยรักษาข้อมูลจริงและการใช้งานเดิม อ้างอิง https://www.psru.ac.th/ ตรวจทั้ง HTML และภาพหน้าจอใน `design/psru-reference-2026-12.png`. ไม่มี Git repository ให้เทียบ diff จึงจำกัดไฟล์เฉพาะ presentation และเอกสาร

แนวคิด `design/homepage-color-concept.png` สร้างด้วย built-in Image Gen สำหรับดูทิศทางเท่านั้น ไม่ใช้ภาพสร้างเป็นรูปบุคคล ข่าว หรือตราบนเว็บจริง Brief: gold hero/navy headline and CTA/real graduation photo frame, six colored quick links, white editorial news, pale-blue curricula, dark-teal research, open SMART rows, gold admission banner, original footer. ยึดข้อมูลและข้อความเดิมเหนือข้อความสมมติในแนวคิด

Design inventory:
- พื้น hero #FFC629, ตัวอักษร/ปุ่ม #0B1930, พื้นหลักสูตร #EAF3FC, วิจัย #073F43, สีรอง #E2EFFF/#E1F4EB/#EEE8FA/#FFE6D6; สีขาวจริงในข่าว/บริการ ไม่มี gradient หรือ overlay ทับภาพ
- Noto Sans Thai/Plus Jakarta เดิม; hero 38–58px desktop, 32–50px mobile; heading 28–40px; body 14–16px; controls กำหนดขนาดชัดเจน
- content max1280, spacing8px, ปุ่ม8px, กรอบภาพ12px, ข่าวเป็นพื้นที่เปิด, หลักสูตรขอบซ้ายสีต่างกัน, SMART เป็นรายการสองคอลัมน์ desktop/หนึ่งคอลัมน์ mobile
- ใช้ Lucide ชุดเดิมเส้น1.7, ไม่มี icon/atom/circle ประดับใหม่; ภาพจริง `/images/4411.jpg` ไม่เปลี่ยน ตราคณะเดิมไม่สร้างใหม่
- ลำดับหน้าและ links เดิม, hero desktop สองคอลัมน์/mobile เรียงลง, ทางลัด6/3คอลัมน์, ข่าวใหญ่หนึ่งเรื่องและข่าวย่อยสองเรื่อง; hover ใช้เส้น/สี ไม่มีการเคลื่อนการ์ด
- Allowed above-fold copy คือ utility/header/hero/CTA/caption/quick-links จาก implementation เดิมทั้งหมด ไม่มีคำโฆษณา สถิติ หรือ badge ใหม่

Intentional deviations จากภาพแนวคิด: คงตราจริง เมนูและ supporting copy เดิม; คงภาพบัณฑิตจริง/ภาพข่าวจริงแทนภาพบุคคลสร้าง; ไม่เพิ่มภาพวิจัยที่ไม่มีหลักฐาน; หลักสูตรเป็นรายชื่อที่ตรวจแล้วแทนกลุ่มสาขาสมมติ; SMART คง5รายการเดิมแทนบริการที่โมเดลแต่ง; คงcontact/footerทางการและไม่ใช้ข้อมูลติดต่อสมมติในconcept; ใช้สีsolidที่กำหนดแทนtexture/gradientจากโมเดล; รักษาloading/empty/unavailableตามข้อมูลจริง

Presentation หลักอยู่ใน `src/app/home-refresh.css` scope ด้วย `.home-page` เพื่อไม่ให้news/program/research/servicesภายในเปลี่ยนตามโดยไม่ตั้งใจ ยังคง global header refinement เดิม เปลี่ยนข้อความ source บน news homepage/archive เป็น “เว็บไซต์คณะ” เพื่อให้ภาษา product ไม่ผูกกับชื่อ CMS; backend เดิมยังใช้ WordPress จริงตาม INTEGRATION.md

## Motion — 14 ธันวาคม 2569

ผู้ใช้ขอใช้ https://motion.dev/docs/react จึงเพิ่ม `motion`15.0.2และlockfileโดยตรง ไม่มีMotion+หรือlicenseบริการอื่น. ใช้ `motion/react-mini` useAnimate กับ inView/hover ตามเอกสารofficial: https://motion.dev/docs/react-use-animate, https://motion.dev/docs/inview, https://motion.dev/docs/hover, https://motion.dev/docs/react-accessibility

`src/components/ui/motion-effects.tsx` เป็นclientislandเดียว ไม่มีwrapperเปลี่ยนlayoutหรือเปลี่ยนpage/servercomponentsเป็นclientทั้งหมด MountหลังfooterในSuspense; remountตามpathname/queryเพื่อcleanupเมื่อเปลี่ยนหน้า/กรอง ใช้DOMelementsโดยตรงกับuseAnimate ไม่scopeผ่านrefที่readonly

HerotranslateY16→0ใน0.55s; headings/news/program/SMART/personnel/publicationcardsและadmissionbannerเข้าviewporttranslateY16→0,opacity0.96→1ใน0.42sทำครั้งเดียวต่อelement; ปุ่ม/ทางลัด/แท็บบุคลากรhoverยก2pxและคืนตำแหน่งใน0.18–0.20s. Motionhoverกรองtouchhoverเทียม ไม่มีautoplayloop,parallax,scrollhijack,typingdelayหรือloadingfake ไม่ซ่อนเนื้อหาในSSRและไม่ให้animationเป็นเงื่อนไขในการอ่านหรือคลิกลิงก์

matchMedia(prefers-reduced-motion:reduce)ตรวจทั้งเริ่มหน้าและเมื่อเปลี่ยนค่าระหว่างใช้: ไม่ลงทะเบียนeffectในreducedmode,หยุดcontrolsและคืนinlineopacity/transformเดิมเมื่อสลับค่า. MutationObserverเฉพาะchildList+requestAnimationFrameรวมงานเพื่อรองรับstreaming/ผลfilter ไม่อ่านscrollpositionทุกframe; cleanupobserver/hover/inView/animationsเมื่อเปลี่ยนroute/query/unmount. ยังไม่ได้อ้างperformancebudgetหรือCoreWebVitalsจากขนาดlibrary

## Reference card grid and casual album — 14 ธันวาคม 2569

ยึดภาพที่2ที่ผู้ใช้แนบเป็นspecของกริด:4คอลัมน์desktop,กรอบwhiteborder16px,thumbnailด้านบน,sourcebadgeเขียวเข้ม,หัวข้อThai16px/1.65,เส้นคั่นและlinkfooter. ใช้โพสต์Facebookจริง5previewเท่านั้นตามที่ผู้ใช้เลือก ไม่เอาข่าวมหาวิทยาลัยในภาพreferenceมาอ้างเป็นข่าวคณะและไม่เติมโพสต์ให้ครบ8. Tablet3/2คอลัมน์ mobile1; ตัวกริดไม่ใช้iframe/panelว่างขนาดใหญ่แบบเดิม

Sourceconstraintsที่ตั้งใจต่างจากreference: ไม่มีpublicationdate/category/จำนวนรูปที่ไม่ยืนยัน,ใช้“Facebook คณะ”เป็นsourcebadge,ปุ่มเปิดcanonicalเพจเพราะไม่มีpostpermalinkในpreview,photo/posterใช้containเพื่อรักษาข้อความประกาศจริง. ลบemoji/asteriskdividerจากcaptionpreviewแบบdeterministic ไม่เขียนclaimใหม่. Card5แถวสองต่อด้วยStudentAdmissionspan3ให้เต็มแถวแทนการปล่อยพื้นที่ว่าง ใช้รูปนักศึกษาที่ผู้ใช้ระบุไฟล์ต้นฉบับ ไม่AI/editfaces. CTAและวันที่แหล่งข้อมูลชัดเจนเหนือbackendimplementationdetails

Album#albumอยู่หลังSMARTก่อนFacebookcards:พื้น#F4F6FA,max1280,ภาพหลักตรงกลางกรอบwhiteสูง480px,ภาพข้างสูง370pxเอียง±3องศาเป็นphotobookstyle; mobileภาพเดี่ยว420px,ตัวภาพcontainไม่cropโปสเตอร์. ปุ่ม48px/46pxมองเห็นfocus,เลือกภาพย่อ,เคาน์เตอร์actual8ภาพและsourceoriginallink. Motionfade/slide0.28sเฉพาะเปลี่ยนภาพ,ไม่มีcontinuousdecorationหรือgradient. เริ่มหยุดนิ่ง กดPlayจึงเล่นทุก5.5s หยุดเมื่อhoverรูป/focus/เปลี่ยนแท็บ/เปลี่ยนภาพเอง. ReducedMotionปิดautoplayและtransitions/rotation แต่manualnavigationยังทำงาน

ใช้useSyncExternalStoreกับmatchMediaโดยตรงเพื่อSSR/hydrationตรงกันและอัปเดตทันทีเมื่อpreferenceเปลี่ยน (Motion15useReducedMotionที่ติดตั้งsnapshotค่าเริ่มต้นในuseStateและไม่subscribeอัปเดต). KeyboardArrowLeft/Rightเฉพาะเมื่อfocusพื้นที่ภาพ ไม่ดักglobalkeys. Swipepointergesture50pxและsuppressclickหลังswipeเพื่อไม่เปิดFacebookโดยไม่ตั้งใจ. ไม่ใช้dragเปลี่ยนverticalscroll; touch-actionpan-y. Sourcepublicalbumภาพเป็นโปสเตอร์แสดงความยินดีตามอัลบั้มจริง ไม่สมมติว่าเป็นภาพกิจกรรมcasual

## Native faculty pages design
ใช้ระบบหน้าภายในร่วมกัน: แถบหัวเรื่องฟ้าอ่อน ขอบทอง breadcrumb และหัวข้อไทยชัดเจน หน้าเกี่ยวกับคณะมีเมนูด้านข้าง 6 รายการ (เปลี่ยนเป็น 2 คอลัมน์บนมือถือ) เนื้อหาเปลี่ยนจาก Elementor เป็น semantic HTML ที่ sanitize แล้ว โดยรักษาข้อความและรูปจากต้นทาง หน้าเอกสารเป็นรายการค้นหาแบบ server GET พร้อมชนิดไฟล์และลิงก์ local; gallery เป็นการ์ดภาพและหน้ารวมรูปของแต่ละกิจกรรม ปุ่มภายในใช้ local routes แผนที่/สื่อภายนอกเปลี่ยนจาก iframe เป็นลิงก์จริงเพื่อไม่โหลด third-party embeds ไม่มีภาพตราหรือข้อมูลที่แต่งขึ้น
