"use client";

import { T, useTranslate } from "@/components/language";
import { useEffect, useId, useRef } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { aboutNavigation } from "@/config/site";

export function AboutMenu({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const t = useTranslate();
  const disclosure = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const panelId = useId();
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (
        disclosure.current &&
        event.target instanceof Node &&
        !disclosure.current.contains(event.target)
      )
        disclosure.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  return (
    <details
      ref={disclosure}
      className={`about-menu ${mobile ? "about-menu-mobile" : "about-menu-desktop"}`}
      onBlurCapture={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.open = false;
          summary.current?.focus();
        }
      }}
    >
      <summary
        ref={summary}
        aria-controls={panelId}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            if (disclosure.current) disclosure.current.open = true;
            disclosure.current?.querySelector("a")?.focus();
          }
        }}
      >
        <T text="เกี่ยวกับคณะ" />
        <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <ul
        className="about-menu-panel"
        id={panelId}
        aria-label={t("เมนูเกี่ยวกับคณะ")}
      >
        {aboutNavigation.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => {
                if (disclosure.current) disclosure.current.open = false;
                onNavigate?.();
              }}
            >
              <T text={item.label} />
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
