"use client";
import { useFormStatus } from "react-dom";
import { RefreshCw } from "lucide-react";
export function SyncButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={disabled || pending}>
      <RefreshCw size={16} />
      {pending ? "กำลังดึงโพสต์…" : "ดึงโพสต์ทันที"}
    </button>
  );
}
