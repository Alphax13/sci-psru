"use client";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { useRef, useState } from "react";

export function Portrait({ current }: { current: string | null }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const src = remove ? null : preview || current;
  return (
    <div className="cms-portrait">
      <div className="cms-portrait-frame">
        {src ? (
          <Image
            src={src}
            alt={preview ? "ตัวอย่างรูปใหม่" : "รูปบุคลากรปัจจุบัน"}
            width={120}
            height={160}
            unoptimized
          />
        ) : (
          <UserRound size={42} aria-hidden />
        )}
      </div>
      <div>
        <label>
          รูปบุคลากร
          <input
            ref={input}
            type="file"
            name="portrait"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby="portrait-help"
            onChange={(event) => {
              const el = event.currentTarget;
              const file = el.files?.[0];
              setPreview(null);
              setRemove(false);
              setError("");
              el.setCustomValidity("");
              if (!file) return;
              function invalid() {
                if (el.files?.[0] !== file) return;
                const message =
                  "กรุณาเลือกภาพ JPG, PNG หรือ WebP ที่เปิดได้ ขนาดไม่เกิน 4 MB และ 24 ล้านพิกเซล";
                el.setCustomValidity(message);
                setError(message);
              }
              if (
                file.size > 4000000 ||
                !["image/jpeg", "image/png", "image/webp"].includes(file.type)
              )
                return invalid();
              const reader = new FileReader();
              reader.onerror = invalid;
              reader.onload = () => {
                const url = String(reader.result);
                const image = new window.Image();
                image.onerror = invalid;
                image.onload = () => {
                  if (el.files?.[0] !== file) return;
                  if (image.naturalWidth * image.naturalHeight > 24000000)
                    return invalid();
                  setPreview(url);
                };
                image.src = url;
              };
              reader.readAsDataURL(file);
            }}
          />
        </label>
        <small id="portrait-help">
          แนะนำภาพแนวตั้ง 3:4 · JPG, PNG หรือ WebP ไม่เกิน 4 MB
        </small>
        {error && <p role="alert">{error}</p>}
        {preview || error ? (
          <button
            type="button"
            onClick={() => {
              if (input.current) {
                input.current.value = "";
                input.current.setCustomValidity("");
              }
              setPreview(null);
              setError("");
            }}
          >
            ยกเลิกการเลือกรูป
          </button>
        ) : (
          current && (
            <label>
              <input
                type="checkbox"
                name="removePortrait"
                checked={remove}
                onChange={(event) => setRemove(event.target.checked)}
              />{" "}
              ลบรูปเมื่อบันทึก
            </label>
          )
        )}
      </div>
    </div>
  );
}
