import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import Link from "next/link";
export function ActionLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <a href={href} className={`button ${secondary ? "button-secondary" : ""}`}>
      {children}
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const Component = href.startsWith("/") ? Link : "a";
  return (
    <Component className="text-link" href={href}>
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </Component>
  );
}
