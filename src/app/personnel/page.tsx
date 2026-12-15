import { T } from "@/components/language";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getPersonnel } from "@/lib/integrations/personnel";
import { PersonnelDirectory } from "@/features/personnel/directory";
export const metadata: Metadata = {
  title: "บุคลากร",
  description:
    "คณะผู้บริหาร ประธานหลักสูตร บุคลากรสายวิชาการ และบุคลากรสายสนับสนุน คณะวิทยาศาสตร์และเทคโนโลยี",
};

export default function PersonnelPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="container">
          <T text="กำลังโหลดรายชื่อบุคลากร…" />
        </main>
      }
    >
      <PersonnelDirectory result={getPersonnel()} />
    </Suspense>
  );
}
