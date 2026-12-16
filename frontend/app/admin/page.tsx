import { Suspense } from "react";
import Admin from "@php/components/admin";
import "@/app/admin/admin.css";
export const metadata = {
  title: "จัดการเว็บไซต์",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <Suspense>
      <Admin />
    </Suspense>
  );
}
