import { Suspense } from "react";
import type { Metadata } from "next";
import "@fontsource-variable/noto-sans-thai";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import "./home-refresh.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MotionEffects } from "@/components/ui/motion-effects";
import { site } from "@/config/site";
import { getPublicationConfig } from "@/config/publication";
const { indexable, origin } = getPublicationConfig();
export const metadata: Metadata = {
  title: {
    default: "SCI PSRU | คณะวิทยาศาสตร์และเทคโนโลยี",
    template: "%s | SCI PSRU",
  },
  description:
    "ข่าวสาร หลักสูตร งานวิจัย และบริการดิจิทัล คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม",
  robots: { index: indexable, follow: indexable },
  ...(indexable
    ? {
        metadataBase: new URL(origin!),
        alternates: { canonical: "/" },
      }
    : {}),
  icons: { icon: "/images/faculty-logo.png" },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        <a className="skip-link" href="#main">
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <div className="utility">
          <div className="container utility-inner">
            <a href="https://www.psru.ac.th/">มหาวิทยาลัยราชภัฏพิบูลสงคราม</a>
            <div>
              <a href={site.admissionUrl}>สำหรับนักศึกษา</a>
            </div>
          </div>
        </div>
        <Header admissionUrl={site.admissionUrl} />
        {children}
        <Footer />
        <Suspense fallback={null}>
          <MotionEffects />
        </Suspense>
      </body>
    </html>
  );
}
