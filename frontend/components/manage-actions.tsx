import { useState } from "react";
import { Trash2 } from "lucide-react";
import { mutate } from "@php/lib/api";
import type { RecordRow } from "./admin";
import { site } from "@/config/site";

export function Remove({
  section,
  code,
  revision,
  label,
  compact = false,
}: {
  section: string;
  code: string | number;
  revision: number;
  label: string;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remote = section === "wordpress" || section === "facebook";
  return (
    <span className="record-remove">
      <button
        type="button"
        disabled={busy}
        className="danger"
        title="ลบ"
        aria-label={"ลบ " + label}
        onClick={async () => {
          if (
            busy ||
            !confirm(
              "ลบ “" +
                label +
                "” ออกจากเว็บไซต์นี้หรือไม่?" +
                (remote ? " ต้นฉบับบนแพลตฟอร์มเดิมจะไม่เปลี่ยนแปลง" : " ย้อนกลับไม่ได้"),
            )
          )
            return;
          setBusy(true);
          setError("");
          try {
            await mutate(
              section === "wordpress"
                ? "/admin/wordpress/" + code
                : "/admin/remove/" + section + "/" + encodeURIComponent(code),
              { revision, previous: label, remove: 1 },
            );
            const target = new URL(window.location.href);
            target.searchParams.delete("edit");
            target.searchParams.delete("saved");
            target.searchParams.set("removed", "1");
            window.location.assign(target.href);
          } catch (e) {
            setError(e instanceof Error ? e.message : "ลบไม่สำเร็จ");
            setBusy(false);
          }
        }}
      >
        <Trash2 size={16} aria-hidden="true" />
        {!compact && (busy ? "กำลังลบ…" : "ลบ")}
      </button>
      {error && <small role="alert">{error}</small>}
    </span>
  );
}

export function ExtraFields({
  section,
  row,
}: {
  section: string;
  row: RecordRow;
}) {
  const d = row.data;
  if (section === "services")
    return (
      <label>
        ลิงก์บริการ
        <input
          name="url"
          required
          type="url"
          maxLength={1500}
          defaultValue={String(
            d.url || (row.code === "new" ? "" : site.smartUrl),
          )}
        />
        <small>ใช้ HTTPS ได้ทั้งเว็บไซต์มหาวิทยาลัยและเว็บไซต์ภายนอก ยกเว้น e-Document ให้ใช้ http://edoc.psru.ac.th/ เท่านั้น</small>
      </label>
    );
  if (section === "facebook")
    return (
      <label>
        ลิงก์โพสต์ Facebook
        <input
          name="permalink"
          required
          type="url"
          defaultValue={String(d.permalink || "")}
        />
        <small>แก้เฉพาะรายการบนเว็บไซต์คณะ</small>
      </label>
    );
  if (section === "album")
    return (
      <label>
        {row.code === "new" ? "เลือกภาพกิจกรรม" : "เปลี่ยนภาพกิจกรรม"}
        <input
          type="file"
          name="photo"
          required={row.code === "new"}
          accept="image/jpeg,image/webp,image/png"
        />
        <small>JPEG, PNG หรือ WebP ไม่เกิน 4 MB</small>
      </label>
    );
  return null;
}
