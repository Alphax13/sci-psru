import "server-only";
import { z } from "zod";
import { values, checkedAt as snapshotDate } from "@/lib/cms/db";
import { personnelSources } from "./personnel-source";
import { safeOfficialUrl } from "@/lib/validation/content";
import type {
  ContentResult,
  PersonnelGroup,
  PersonnelRecord,
} from "@/types/content";

const sourceUrls = personnelSources.map(
  (source) => `https://science.psru.ac.th/${source.path}/`,
);
const officialPage = z.string().refine((url) => sourceUrls.includes(url));
const groupId = z.enum(["executive", "chairs", "academic", "support"]);
const schema = z.object({
  checkedAt: z.iso.datetime(),
  groups: z
    .array(
      z.object({
        id: groupId,
        label: z.string().min(1),
        source: officialPage,
        items: z
          .array(
            z.object({
              id: z.string().regex(/^(executive|chairs|academic|support)-\d+$/),
              group: groupId,
              section: z.string().nullable(),
              name: z.string().min(1).max(200),
              details: z.array(z.string().max(1000)).max(20),
              email: z.email().nullable(),
              source: officialPage,
              sourceImage: z
                .string()
                .refine(
                  (url) =>
                    !!safeOfficialUrl(url) &&
                    new URL(url).pathname.startsWith("/wp-content/uploads/"),
                )
                .nullable(),
              image: z
                .string()
                .regex(
                  /^(?:\/images\/personnel\/[a-f0-9]{20}\.webp|\/personnel\/photo\/(?:executive|chairs|academic|support)-\d+\/\d+)$/,
                )
                .nullable(),
            }),
          )
          .min(1)
          .max(300),
      }),
    )
    .length(4),
});

export function getPersonnel(): ContentResult<PersonnelRecord> & {
  groups: { id: PersonnelGroup; label: string; source: string }[];
} {
  const unavailable = {
    state: "unavailable" as const,
    items: [],
    groups: [],
    source: "https://science.psru.ac.th/",
    checkedAt: null,
    message: "ขณะนี้ไม่สามารถแสดงข้อมูลบุคลากรได้ กรุณาดูรายชื่อจากเว็บไซต์คณะต้นทาง",
  };
  const people = values("people");
  const result = schema.safeParse({
    checkedAt: snapshotDate("people"),
    groups: values("groups").map((group) => ({
      ...group,
      items: people.filter((p) => p.group === group.id),
    })),
  });
  if (!result.success) return unavailable;
  const { groups, checkedAt } = result.data;
  if (new Set(groups.map((group) => group.id)).size !== 4) return unavailable;
  if (
    groups.some((group) =>
      group.items.some(
        (item) =>
          item.group !== group.id ||
          item.source !== group.source ||
          !item.id.startsWith(`${group.id}-`),
      ),
    )
  )
    return unavailable;
  const items = groups.flatMap((group) => group.items);
  if (new Set(items.map((item) => item.id)).size !== items.length)
    return unavailable;
  return {
    state: "cached",
    items,
    groups: groups.map(({ id, label, source }) => ({ id, label, source })),
    source: "https://science.psru.ac.th/",
    checkedAt,
    message:
      "ข้อมูลสำเนาจากหน้าบุคลากรที่เผยแพร่สาธารณะ ณ วันที่ดึงข้อมูล ตำแหน่งและสังกัดอาจเปลี่ยนแปลงได้",
  };
}
