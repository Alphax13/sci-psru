import { T } from "@/components/language";
import {
  Layers3,
  FileCheck2,
  CalendarDays,
  FlaskConical,
  MonitorCheck,
  ArrowUpRight,
} from "lucide-react";
import { ActionLink } from "@/components/ui/links";
import type { ContentResult, SmartService } from "@/types/content";
const icons = [Layers3, FileCheck2, CalendarDays, FlaskConical, MonitorCheck];
export function SmartSection({
  result,
}: {
  result: ContentResult<SmartService>;
}) {
  return (
    <section className="section smart-section" id="services">
      <div className="container">
        <div className="section-heading">
          <div>
            <h2>
              <T text="บริการดิจิทัล" />{" "}
              <span className="blue-text">SCI SMART</span>
            </h2>
            <p>
              <T text="บริการดิจิทัล เชื่อมทุกการทำงาน" />
            </p>
          </div>
          <ActionLink href="/services" secondary>
            <T text="สำรวจบริการดิจิทัล" />
          </ActionLink>
        </div>
        <div className="smart-grid">
          {result.items.map((s, i) => {
            const Icon = icons[i];
            return (
              <a className="smart-card" href={s.url} key={s.id}>
                <span className="smart-icon">
                  <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <div>
                  <h3>{s.name}</h3>
                  <p>
                    <T text={s.description} />
                  </p>
                  <small>
                    <T text="เปิดผ่าน SCI SMART" />
                  </small>
                </div>
                <ArrowUpRight size={19} aria-hidden="true" />
              </a>
            );
          })}
        </div>
        <p className="source-note">{result.message}</p>
      </div>
    </section>
  );
}
