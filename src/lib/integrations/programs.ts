import "server-only";
import { values, mapping, checkedAt } from "@/lib/cms/db";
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
    const catalog = parseProgramCatalog(
      { checkedAt: checkedAt("programs"), items: values("programs") },
      { records: mapping("details") },
      { documents: mapping("documents") },
    );
    return {
      state: "cached",
      ...catalog,
      source: `${official}/program/`,
      message:
        "",
    };
  } catch {
    return unavailable;
  }
}
