import { Suspense } from "react";
import Admin from "@php/components/admin";
import "@/app/admin/admin.css";
import "@php/components/rich.css";
import "./desk.css";
import "./people.css";
import "./programs.css";
import "./library.css";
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
