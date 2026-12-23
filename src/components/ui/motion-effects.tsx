"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAnimate } from "motion/react-mini";
import { hover, inView } from "motion";
import Lenis from "lenis";
import { bindCardLight } from "./card-light";

const revealSelector = [
  "main .hero-copy",
  "main .hero-media",
  ".quick-access > a > span",
  "main .section-heading",
  ".personnel-intro > .container",
  ".personnel-section-heading",
  "main .news-card",
  "main .program-card",
  "main .smart-card",
  "main .personnel-card",
  "main .archive-card",
  "main .publication-card",
  "main .admission-banner",
  "main .facebook-post-card",
  "main .student-admission",
].join(",");
const hoverSelector =
  "main .button, .header-admission, .quick-access > a, .personnel-tabs > a";

// A single enhancement island preserves server-rendered content and native links.
function RouteMotion() {
  const [, animate] = useAnimate<HTMLElement>();
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose = () => {};
    function setup() {
      dispose();
      if (preference.matches) return;
      const seen = new WeakSet<Element>();
      const hoverBound = new WeakSet<Element>();
      const disposers: (() => void)[] = [];
      if (
        !location.pathname.startsWith("/admin") &&
        matchMedia("(any-pointer: fine)").matches
      ) {
        disposers.push(bindCardLight());
        const scroll = new Lenis({
          autoRaf: true,
          lerp: 0.145,
          allowNestedScroll: true,
          stopInertiaOnNavigate: true,
          prevent: (node) =>
            node.matches("dialog, textarea, select, [contenteditable]"),
          virtualScroll: () =>
            document.body.style.overflow !== "hidden" &&
            !document.querySelector("dialog[open]"),
        });
        disposers.push(() => scroll.destroy());
      }
      const originals = new Map<
        HTMLElement,
        { transform: string; opacity: string }
      >();
      const controls = new Set<ReturnType<typeof animate>>();
      let frame = 0;
      function remember(element: HTMLElement) {
        if (!originals.has(element))
          originals.set(element, {
            transform: element.style.transform,
            opacity: element.style.opacity,
          });
      }
      function scan() {
        frame = 0;
        const targets = Array.from(
          document.querySelectorAll<HTMLElement>(revealSelector),
        ).filter((element) => !seen.has(element));
        targets.forEach((element) => seen.add(element));
        if (targets.length)
          disposers.push(
            inView(
              targets,
              (element) => {
                const target = element as HTMLElement;
                if (!target.isConnected) return;
                remember(target);
                const hero = target.matches(".hero-copy, .hero-media");
                const shortcut = target.matches(".quick-access > a > span");
                const item = shortcut ? target.parentElement! : target;
                const index = Array.from(item.parentElement!.children).indexOf(
                  item,
                );
                const stagger =
                  shortcut ||
                  target.matches(
                    ".news-card,.program-card,.archive-card,.smart-card",
                  );
                controls.add(
                  animate(
                    target,
                    {
                      transform: [
                        shortcut ? "translateY(8px)" : "translateY(16px)",
                        "translateY(0px)",
                      ],
                      ...(hero ? {} : { opacity: [0.72, 1] }),
                    },
                    {
                      delay: stagger ? (index % (shortcut ? 6 : 3)) * 0.055 : 0,
                      duration: hero ? 0.55 : 0.42,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  ),
                );
              },
              { amount: 0.12, margin: "0px 0px -24px 0px" },
            ),
          );
        const buttons = Array.from(
          document.querySelectorAll<HTMLElement>(hoverSelector),
        ).filter((element) => !hoverBound.has(element));
        buttons.forEach((element) => hoverBound.add(element));
        if (buttons.length)
          disposers.push(
            hover(buttons, (element) => {
              const target = element as HTMLElement;
              remember(target);
              controls.add(
                animate(
                  target,
                  { transform: "translateY(-2px)" },
                  { duration: 0.18 },
                ),
              );
              return () => {
                controls.add(
                  animate(
                    target,
                    { transform: "translateY(0px)" },
                    { duration: 0.2 },
                  ),
                );
              };
            }),
          );
      }
      // Register streamed sections, filter results and client-side route updates.
      const observer = new MutationObserver(() => {
        if (!frame) frame = requestAnimationFrame(scan);
      });
      observer.observe(document.body, { childList: true, subtree: true });
      scan();
      dispose = () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        disposers.forEach((stop) => stop());
        controls.forEach((control) => control.stop());
        originals.forEach((original, element) => {
          element.style.transform = original.transform;
          element.style.opacity = original.opacity;
        });
      };
    }
    setup();
    preference.addEventListener("change", setup);
    return () => {
      preference.removeEventListener("change", setup);
      dispose();
    };
  }, [animate]);
  return null;
}

export function MotionEffects() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return <RouteMotion key={`${pathname}?${searchParams}`} />;
}
