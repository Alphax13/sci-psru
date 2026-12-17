import { Suspense } from "react";
import Research from "@php/components/research";
import "@/app/research/research.css";
export default function Page() {
  return (
    <Suspense>
      <Research />
    </Suspense>
  );
}
