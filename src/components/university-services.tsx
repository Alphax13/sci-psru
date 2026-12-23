import {
  ArrowUpRight,
  ClipboardCheck,
  FileText,
  Files,
  Monitor,
} from "lucide-react";
import { T } from "@/components/language";

const services = [
  {
    name: "IMIS",
    href: "https://imis.psru.ac.th/main/login.php",
    icon: Monitor,
  },
  {
    name: "e-Document",
    href: "http://edoc.psru.ac.th/e-document3/e-document/loging.php",
    icon: FileText,
  },
  {
    name: "DIGIDOCS",
    href: "https://digidocs.psru.ac.th/index.php",
    icon: Files,
  },
  {
    name: "ระบบประเมินการสอนออนไลน์",
    href: "https://assess.psru.ac.th/",
    icon: ClipboardCheck,
  },
];

export type UniversityService = {
  id: string;
  name: string;
  url: string;
  description: string;
};

export function universityLinks(items?: UniversityService[]) {
  return (
    items?.map(({ id, name, url, description }) => ({
      id,
      name,
      href: url,
      description,
      icon: services.find((s) => s.href === url)?.icon ?? Monitor,
    })) ??
    services.map((s) => ({
      ...s,
      id: s.href,
      description: new URL(s.href).hostname,
    }))
  );
}

export function UniversityServices({ items }: { items?: UniversityService[] }) {
  const links = universityLinks(items);
  if (!links.length) return null;
  return (
    <section className="services-directory" aria-labelledby="university-title">
      <h2 id="university-title">
        <T text="บริการของมหาวิทยาลัย" />
      </h2>
      <ul className="service-list">
        {links.map(({ id, name, href, description, icon: Icon }) => (
          <li key={id}>
            <a className="service-row" href={href} referrerPolicy="no-referrer">
              <Icon size={27} strokeWidth={1.7} aria-hidden="true" />
              <div>
                <h3>
                  <T text={name} />
                </h3>
                <p>
                  {description}
                  {href.startsWith("http:") && " (HTTP)"}
                </p>
              </div>
              <ArrowUpRight
                className="service-arrow"
                size={21}
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
