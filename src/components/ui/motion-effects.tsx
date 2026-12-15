"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAnimate } from "motion/react-mini";
import { hover, inView } from "motion";

const revealSelector = [
  "main .hero-copy",
  "main .hero-media",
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
                remember(target);
                const hero = target.matches(".hero-copy, .hero-media");
                controls.add(
                  animate(
                    target,
                    {
                      transform: ["translateY(16px)", "translateY(0px)"],
                      ...(hero ? {} : { opacity: [0.96, 1] }),
                    },
                    { duration: hero ? 0.55 : 0.42, ease: [0.22, 1, 0.36, 1] },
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
