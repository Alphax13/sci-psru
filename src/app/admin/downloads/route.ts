import { authorized } from "@/lib/cms/auth";
import { transaction } from "@/lib/cms/db";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getFacultyPages } from "@/lib/integrations/faculty-pages";
import type { Change } from "@/features/faculty/downloads";

function fail(message: string, status = 422) {
  return Response.json({ message }, { status });
}
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    new URL(origin).host !== req.headers.get("host") ||
    !(await authorized())
  )
    return fail("กรุณาเข้าสู่ระบบใหม่", 403);
  if (Number(req.headers.get("content-length")) > 2200000)
    return fail("ไฟล์เกิน 2 MB");
  const form = await req.formData();
  const code = String(form.get("code") || randomUUID());
  const original = getFacultyPages()
    .pages.find((p) => p.path === "/downloads")
    ?.documents.some((d) => d.url?.startsWith("/files/faculty/" + code + "."));
  const title = String(form.get("title") || "").trim(),
    category = String(form.get("category") || "").trim();
  const file = form.get("file");
  let bytes: Buffer | undefined,
    ext = "";
  if (file instanceof File && file.name) {
    if (!file.size || file.size > 2097152)
      return fail("กรุณาเลือกไฟล์ขนาดไม่เกิน 2 MB");
    ext = file.name.split(".").pop()!.toLowerCase();
    bytes = Buffer.from(await file.arrayBuffer());
    const signature = bytes.subarray(0, 4).toString("hex");
    if (!(
      (ext === "pdf" && signature === "25504446") ||
      (["docx", "xlsx"].includes(ext) &&
        signature === "504b0304" &&
        bytes.includes(Buffer.from("[Content_Types].xml")) &&
        bytes.includes(
          Buffer.from(ext === "docx" ? "word/document.xml" : "xl/workbook.xml"),
        ))
    ))
      return fail("รูปแบบไฟล์ไม่ถูกต้อง");
  }
  const result = transaction((sql) => {
    const row = sql
      .prepare(
        "SELECT revision,payload FROM content WHERE section='downloads' AND code=?",
      )
      .get(code);
    if (Number(form.get("revision")) !== (row?.revision ?? 0))
      return fail("ข้อมูลเปลี่ยนแปลงแล้ว กรุณาโหลดหน้าใหม่", 409);
    const old: Change["data"] | null = row
      ? JSON.parse(String(row.payload))
      : null;
    const remove = form.get("remove") === "1";
    if (remove) {
      if (!old || original) return fail("กรุณาใช้การซ่อนสำหรับเอกสารเดิม");
      sql
        .prepare(
          "DELETE FROM content WHERE section IN ('downloads','download_files') AND code=?",
        )
        .run(code);
    } else {
      if (
        !title ||
        !category ||
        title.length > 200 ||
        category.length > 80 ||
        (!row && form.get("code") && !original) ||
        (!bytes && !old && !original)
      )
        return fail("ตรวจสอบชื่อ หมวดหมู่ และไฟล์");
      const data = {
        title,
        category,
        published: form.has("published"),
        ext: ext || old?.ext || "",
        size: bytes?.length || old?.size || 0,
      };
      const save = sql.prepare(
        "INSERT INTO content(section,code,payload) VALUES(?,?,?) ON CONFLICT(section,code) DO UPDATE SET payload=excluded.payload,revision=revision+1",
      );
      save.run("downloads", code, JSON.stringify(data));
      if (bytes)
        save.run(
          "download_files",
          code,
          JSON.stringify(bytes.toString("base64")),
        );
    }
    sql
      .prepare("INSERT INTO audit(action,target) VALUES(?,?)")
      .run(remove ? "delete" : "save", "downloads/" + code);
    return Response.json({ ok: true });
  });
  if (result.ok) revalidatePath("/downloads");
  return result;
}
