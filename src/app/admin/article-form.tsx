"use client";
import { useState, type ReactNode } from "react";
import { submitArticle } from "./actions";

export function ArticleForm({
  action,
  hasPhoto,
  children,
}: {
  action: (form: FormData) => Promise<string>;
  hasPhoto: boolean;
  children: ReactNode;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  return (
    <form
      action={submitArticle}
      aria-busy={saving}
      onSubmit={async (event) => {
        event.preventDefault();
        if (saving) return;
        const data = new FormData(event.currentTarget);
        setSaving(true);
        setError("");
        try {
          const message = await action(data);
          if (message) setError(message);
        } catch {
          setError("ยังยืนยันการบันทึกไม่ได้ โปรดตรวจรายการข่าวก่อนส่งอีกครั้ง");
        } finally {
          setSaving(false);
        }
      }}
      onChange={(event) => {
        const fields = event.currentTarget.elements;
        const input = fields.namedItem("photo") as HTMLInputElement;
        const remove = fields.namedItem("remove") as HTMLInputElement | null;
        const alt = fields.namedItem("alt") as HTMLInputElement;
        const file = input.files?.[0];
        alt.required = !!file || (hasPhoto && !remove?.checked);
        input.setCustomValidity(
          file &&
            (file.size > 4000000 ||
              !["image/jpeg", "image/png", "image/webp"].includes(file.type))
            ? "เลือกภาพ JPG, PNG หรือ WebP ขนาดไม่เกิน 4 MB"
            : "",
        );
      }}
    >
      <fieldset disabled={saving} className="min-w-0">
        {children}
      </fieldset>
      {saving && <p role="status">กำลังบันทึกข่าว…</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
