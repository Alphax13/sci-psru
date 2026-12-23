"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Detail from "@php/components/program-detail";
function Content() {
  const params = useSearchParams();
  return <Detail slug={params.get("slug") || ""} />;
}
export default function Page() {
  return (
    <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
      <Content />
    </Suspense>
  );
}
