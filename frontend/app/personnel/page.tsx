import { Suspense } from "react";
import { LivePersonnel } from "@php/components/directories";
export default function Page() {
  return (
    <Suspense>
      <LivePersonnel />
    </Suspense>
  );
}
