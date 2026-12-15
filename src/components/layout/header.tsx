"use client";
import { T, useTranslate } from "@/components/language";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navigation } from "@/config/site";
import { AboutMenu } from "./about-menu";
export function Header({ admissionUrl }: { admissionUrl: string }) {
  const t = useTranslate();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    dialog.current?.close();
    trigger.current?.focus();
  }
  useEffect(() => {
    const el = dialog.current;
    const onClose = () => {
      document.body.style.overflow = "";
      trigger.current?.setAttribute("aria-expanded", "false");
      trigger.current?.focus();
    };
    const onResize = () => {
      if (window.innerWidth >= 1180 && el?.open) el.close();
    };
    el?.addEventListener("close", onClose);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = "";
      el?.removeEventListener("close", onClose);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return (
    <header className="header">
      <div className="container header-inner">
        <Link
          href="/#main"
          className="brand"
          aria-label={t(
            "คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม หน้าแรก",
          )}
        >
          <Image
            src="/images/faculty-logo.png"
            width={52}
            height={52}
            alt=""
            priority
          />
          <span>
            <strong>
              <T text="คณะวิทยาศาสตร์และเทคโนโลยี" />
            </strong>
            <small>
              <T text="มหาวิทยาลัยราชภัฏพิบูลสงคราม" />
            </small>
          </span>
        </Link>
        <nav aria-label={t("เมนูหลัก")} className="desktop-nav">
          {navigation.slice(1).map((n) =>
            n.label === "เกี่ยวกับคณะ" ? (
              <AboutMenu key={n.href} />
            ) : (
              <Link
                key={n.href}
                href={n.href}
                aria-current={
                  n.href === pathname || pathname.startsWith(n.href + "/")
                    ? "page"
                    : undefined
                }
              >
                <T text={n.label} />
              </Link>
            ),
          )}
        </nav>
        <a href={admissionUrl} className="button header-admission">
          <T text="สมัครเรียน" />
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <button
          ref={trigger}
          className="menu-trigger"
          aria-label={t("เปิดเมนูหลัก")}
          aria-controls="mobile-menu"
          aria-haspopup="dialog"
          aria-expanded="false"
          onClick={() => {
            dialog.current?.showModal();
            trigger.current?.setAttribute("aria-expanded", "true");
            document.body.style.overflow = "hidden";
          }}
        >
          <Menu aria-hidden="true" />
        </button>
        <dialog
          ref={dialog}
          id="mobile-menu"
          className="mobile-dialog"
          aria-labelledby="menu-heading"
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const controls = [
              ...event.currentTarget.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex="0"]',
              ),
            ].filter((element) => element.getClientRects().length > 0);
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="mobile-panel">
            <div className="mobile-top">
              <h2 id="menu-heading">
                <T text="สำรวจ SCI PSRU" />
              </h2>
              <button
                aria-label={t("ปิดเมนู")}
                className="icon-button"
                onClick={close}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <nav aria-label={t("เมนูหลักบนมือถือ")}>
              {navigation.map((n) =>
                n.label === "เกี่ยวกับคณะ" ? (
                  <AboutMenu key={n.href} mobile onNavigate={close} />
                ) : (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={close}
                    aria-current={
                      n.href === pathname || pathname.startsWith(n.href + "/")
                        ? "page"
                        : undefined
                    }
                  >
                    <T text={n.label} />
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                ),
              )}
            </nav>
            <a className="button" href={admissionUrl}>
              <T text="สมัครเรียน" />
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </dialog>
      </div>
    </header>
  );
}
