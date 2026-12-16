"use client";

import { Atom, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslate } from "@/components/language";

export function ScienceOrbit() {
  const ref = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const t = useTranslate();
  const controls = useRef<ReturnType<
    typeof import("./orbit-scene").mountOrbit
  > | null>(null);
  useEffect(() => {
    controls.current?.setPaused(paused);
  }, [paused]);
  useEffect(() => {
    const host = ref.current!;
    const hero = host.closest<HTMLElement>(".hero")!;
    const observer = new IntersectionObserver(([entry]) => {
      hero.toggleAttribute("data-visible", entry.isIntersecting);
    });
    observer.observe(hero);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let generation = 0;
    function setup() {
      const current = ++generation;
      controls.current?.dispose();
      controls.current = null;
      if (motion.matches) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!context) return;
      import("./orbit-scene")
        .then(({ mountOrbit }) => {
          if (generation === current) {
            controls.current = mountOrbit(host, canvas, context);
            controls.current.setPaused(!!hero.querySelector("[data-paused]"));
          }
        })
        .catch(() => {
          // Keep the static atom if the optional WebGL chunk cannot load.
          canvas.remove();
        });
    }
    setup();
    motion.addEventListener("change", setup);
    return () => {
      generation++;
      motion.removeEventListener("change", setup);
      observer.disconnect();
      hero.removeAttribute("data-visible");
      controls.current?.dispose();
      controls.current = null;
    };
  }, []);
  return (
    <>
      <span className="science-orbit" ref={ref} aria-hidden="true">
        <Atom strokeWidth={1.2} />
      </span>
      <button
        type="button"
        className="hero-animation-control"
        data-paused={paused ? "" : undefined}
        aria-label={t(paused ? "เล่นภาพเคลื่อนไหวต่อ" : "หยุดภาพเคลื่อนไหวชั่วคราว")}
        onClick={() => setPaused(!paused)}
      >
        {paused ? (
          <Play size={18} aria-hidden="true" />
        ) : (
          <Pause size={18} aria-hidden="true" />
        )}
      </button>
    </>
  );
}
