"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Faculty from "@php/components/faculty-page";
function Content() {
  const params = useSearchParams();
  return (
    <Faculty
      slug={["faculty-page/?id=" + encodeURIComponent(params.get("id") || "")]}
    />
  );
}
export default function Page() {
  return (
    <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
      <Content />
    </Suspense>
  );
}
