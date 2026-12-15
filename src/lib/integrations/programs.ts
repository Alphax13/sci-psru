import "server-only";
import snapshot from "@/config/programs.verified.json";
import details from "@/config/programs.details.json";
import documents from "@/config/program-documents.verified.json";
import { official } from "@/config/site";
import { parseProgramCatalog } from "@/features/programs/model";
import type { ContentResult, ProgramDetails } from "@/types/content";
export async function getPrograms(): Promise<ContentResult<ProgramDetails>> {
  const unavailable: ContentResult<ProgramDetails> = {
    state: "unavailable",
    items: [],
    source: `${official}/program/`,
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถแสดงข้อมูลหลักสูตรที่ตรวจสอบแล้วได้ กรุณาอ่านข้อมูลจากเว็บไซต์คณะ",
  };
  if (process.env.PROGRAMS_ENABLED === "false") return unavailable;
  try {
    const catalog = parseProgramCatalog(snapshot, details, documents);
    return {
      state: "cached",
      ...catalog,
      source: `${official}/program/`,
      message:
        "รายชื่อจากฐานข้อมูลคณะและเอกสารที่ตรวจอ่าน สถานะรับสมัครต้องตรวจสอบจากประกาศล่าสุด",
    };
  } catch {
    return unavailable;
  }
}
