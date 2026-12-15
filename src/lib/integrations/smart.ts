import "server-only";
import { site } from "@/config/site";
import type {
  ContentResult,
  SmartService,
  PublicTqfResult,
} from "@/types/content";
import { positiveInteger } from "./wordpress";
import { publicTqfEmptySchema } from "@/lib/validation/smart";
import { readLimitedJson, isJsonResponse } from "./response";

export const publicTqfUrl = new URL("/api/public/tqf/documents", site.smartUrl)
  .href;

export async function getPublicTqfDocuments(): Promise<PublicTqfResult> {
  const unavailable: PublicTqfResult = {
    state: "unavailable",
    items: [],
    source: publicTqfUrl,
    checkedAt: null,
    message: "ไม่สามารถยืนยันข้อมูลเอกสารสาธารณะได้ในขณะนี้ กรุณาตรวจสอบผ่าน SCI SMART",
  };
  if (process.env.SMART_TQF_ENABLED === "false") return unavailable;
  try {
    const response = await fetch(publicTqfUrl, {
      method: "GET",
      redirect: "error",
      credentials: "omit",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(
        positiveInteger(process.env.SMART_TIMEOUT_MS, 8000, 15000),
      ),
      next: {
        revalidate: positiveInteger(
          process.env.CONTENT_REVALIDATE_SECONDS,
          900,
          86400,
        ),
        tags: ["smart-public-tqf"],
      },
    });
    if (!response.ok || !isJsonResponse(response)) return unavailable;
    if (
      !publicTqfEmptySchema.safeParse(await readLimitedJson(response, 256_000))
        .success
    )
      return unavailable;
    return {
      ...unavailable,
      state: "cached",
      checkedAt: new Date().toISOString(),
      message:
        "แหล่งข้อมูลสาธารณะยังไม่ส่งรายการเอกสารกลับมา ข้อมูลอาจเป็นแคชตามรอบอัปเดต",
    };
  } catch {
    return unavailable;
  }
}
export async function getSmartServices(): Promise<ContentResult<SmartService>> {
  const names = [
    ["asset", "SCI Asset 360", "ครุภัณฑ์และทรัพย์สิน"],
    ["tqf", "TQF (มคอ.)", "เอกสารมาตรฐานหลักสูตร"],
    ["room", "Room Booking", "ห้องและพื้นที่ใช้งาน"],
    ["research", "Research", "ระบบงานวิจัย"],
    ["work", "E-Work", "ภาระงานบุคลากร"],
  ];
  return {
    state: "cached",
    source: site.smartUrl,
    checkedAt: null,
    message: "เปิดผ่าน SCI SMART และเข้าสู่ระบบตามสิทธิ์ของคุณ",
    items: names.map(([id, name, description]) => ({
      id,
      name,
      description,
      url: site.smartUrl,
      access: "portal",
    })),
  };
}
