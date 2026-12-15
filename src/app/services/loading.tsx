import { T } from "@/components/language";
export default function LoadingServices() {
  return (
    <main id="main" className="container section" tabIndex={-1}>
      <h1>
        <T text="บริการดิจิทัล" />
      </h1>
      <p role="status">
        <T text="กำลังตรวจสอบข้อมูลเอกสารสาธารณะ…" />
      </p>
    </main>
  );
}
