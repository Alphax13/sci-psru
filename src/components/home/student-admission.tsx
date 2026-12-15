import { T } from "@/components/language";
import Image from "next/image";
import { ActionLink } from "@/components/ui/links";
import { site } from "@/config/site";

export function StudentAdmission() {
  return (
    <section className="student-admission" aria-label="เริ่มต้นสมัครเรียน">
      <div className="student-admission-copy">
        <h2>
          <T text="อนาคตของคุณ" />
          <br />
          <T text="เริ่มต้นที่นี่" />
        </h2>
        <p>
          <T text="ค้นหาเส้นทางที่ใช่" />
          <br />
          <T text="กับคณะวิทยาศาสตร์และเทคโนโลยี" />
        </p>
        <ActionLink href={site.admissionUrl}>
          <T text="สมัครเรียนกับเรา" />
        </ActionLink>
        <small>
          <T text="ตรวจสอบกำหนดการและประกาศรับสมัครจากมหาวิทยาลัย" />
        </small>
      </div>
      <div className="student-admission-media">
        <Image
          src="/images/faculties-showcase.webp"
          alt="นักศึกษาหญิงและชายสวมแว่นตานิรภัย"
          width={1448}
          height={1086}
          sizes="(max-width: 767px) 90vw, (max-width: 1179px) 50vw, 500px"
        />
      </div>
    </section>
  );
}
