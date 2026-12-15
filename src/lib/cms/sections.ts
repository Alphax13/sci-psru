export const sections = {
  pages: { label: "หน้าคณะ", fields: ["title", "html"] },
  people: { label: "บุคลากร", fields: ["name", "email", "details"] },
  programs: { label: "หลักสูตร", fields: ["name", "level", "year"] },
  services: { label: "บริการ SCI SMART", fields: ["name", "description"] },
  facebook: { label: "ข่าว Facebook", fields: ["title"] },
  album: { label: "ภาพกิจกรรม", fields: ["alt"] },
} as const;
export function sectionKey(value: string) {
  return Object.hasOwn(sections, value)
    ? (value as keyof typeof sections)
    : null;
}
export const fieldLabels = {
  name: "ชื่อ",
  email: "อีเมล",
  details: "รายละเอียด (บรรทัดละหนึ่งรายการ)",
  title: "หัวข้อ",
  html: "เนื้อหา HTML",
  level: "ระดับการศึกษา",
  year: "ปีหลักสูตร พ.ศ.",
  description: "คำอธิบาย",
  alt: "คำอธิบายภาพ",
};
export const states = {
  draft: "ฉบับร่าง",
  published: "เผยแพร่",
  archived: "เก็บเข้าคลัง",
};
