"use client";

import { T } from "@/components/language";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowUpRight,
} from "lucide-react";
import type { AlbumPhoto } from "@/lib/integrations/facebook-album";

function subscribeReducedMotion(update: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
const getReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverReducedMotion = () => true;

export function AlbumCarousel({ photos }: { photos: AlbumPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const carousel = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    serverReducedMotion,
  );
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const thumbnails = useRef<HTMLDivElement>(null);
  const current = photos[index];
  const previous = photos[(index - 1 + photos.length) % photos.length];
  const next = photos[(index + 1) % photos.length];
  const active = playing && !reduced && photos.length > 1;
  function move(step: number) {
    setPlaying(false);
    setIndex((value) => (value + step + photos.length) % photos.length);
  }
  useEffect(() => {
    if (!active || !visible) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % photos.length),
      5500,
    );
    return () => window.clearInterval(timer);
  }, [active, visible, photos.length]);
  useEffect(() => {
    let inView = false;
    const onVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      onVisibility();
    });
    if (carousel.current) observer.observe(carousel.current);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  useEffect(() => {
    const element = thumbnails.current;
    const button = element?.children[index] as HTMLElement | undefined;
    if (element && button)
      element.scrollTo({
        left: Math.max(
          0,
          button.offsetLeft -
            element.offsetLeft -
            element.clientWidth / 2 +
            button.clientWidth / 2,
        ),
        behavior: reduced ? "instant" : "smooth",
      });
  }, [index, reduced]);
  return (
    <div
      className="album-carousel"
      ref={carousel}
      role="region"
      aria-roledescription="สไลด์โชว์"
      aria-label="ภาพความสำเร็จจากอัลบั้ม Facebook"
      onFocusCapture={(event) => {
        if (!event.target.closest(".album-play")) setPlaying(false);
      }}
    >
      <div
        className="album-stage"
        role="group"
        tabIndex={0}
        aria-label="พื้นที่แสดงภาพ ใช้ปุ่มลูกศรซ้ายและขวาเพื่อเลื่อนภาพ"
        onPointerDown={(event) => {
          suppressClick.current = false;
          if (event.pointerType !== "mouse")
            pointerStart.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const start = pointerStart.current;
          pointerStart.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            suppressClick.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <button
          className="album-preview album-preview-previous"
          type="button"
          onClick={() => move(-1)}
          aria-label="เลือกภาพก่อนหน้า"
          tabIndex={-1}
        >
          <Image src={previous.url} alt="" fill sizes="320px" />
        </button>
        <div className="album-current">
          <AnimatePresence initial={false} mode="wait">
            <motion.a
              key={current.id}
              href={current.source}
              className="album-photo"
              data-album-photo={current.id}
              aria-label={`เปิดภาพที่ ${index + 1} บน Facebook`}
              initial={reduced ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? {} : { opacity: 0, x: -18 }}
              transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut" }}
            >
              <Image
                src={current.url}
                alt={current.alt}
                fill
                sizes="(max-width: 767px) 85vw, 440px"
              />
            </motion.a>
          </AnimatePresence>
        </div>
        <button
          className="album-preview album-preview-next"
          type="button"
          onClick={() => move(1)}
          aria-label="เลือกภาพถัดไป"
          tabIndex={-1}
        >
          <Image src={next.url} alt="" fill sizes="320px" />
        </button>
      </div>
      <div className="album-controls">
        <span className="album-count" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}{" "}
          <span>/ {String(photos.length).padStart(2, "0")}</span>
        </span>
        <div className="album-transport">
          <button
            type="button"
            className="album-control"
            aria-label="ภาพก่อนหน้า"
            onClick={() => move(-1)}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="album-control album-play"
            aria-label={active ? "หยุดสไลด์โชว์" : "เล่นสไลด์โชว์"}
            disabled={reduced || photos.length < 2}
            title={
              reduced
                ? "ปิดการเล่นอัตโนมัติตามการตั้งค่าลดการเคลื่อนไหว"
                : active
                  ? "หยุดสไลด์โชว์"
                  : "เล่นสไลด์โชว์"
            }
            onClick={() => {
              if (
                !window.matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                setPlaying((value) => !value);
            }}
          >
            {active ? (
              <Pause size={18} aria-hidden="true" />
            ) : (
              <Play size={18} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="album-control"
            aria-label="ภาพถัดไป"
            onClick={() => move(1)}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
        <a className="album-original" href={current.source}>
          <T text="เปิดภาพต้นฉบับ" />
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div
        ref={thumbnails}
        className="album-thumbnails"
        role="group"
        aria-label="เลือกภาพในสไลด์โชว์"
      >
        {photos.map((photo, photoIndex) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`แสดงภาพที่ ${photoIndex + 1}`}
            aria-current={index === photoIndex ? "true" : undefined}
            onClick={() => {
              setPlaying(false);
              setIndex(photoIndex);
            }}
          >
            <Image src={photo.url} alt="" width={64} height={72} />
          </button>
        ))}
      </div>
      <p
        className="sr-only"
        role="status"
        aria-live={active ? "off" : "polite"}
      >
        <T text="ภาพที่" /> {index + 1} <T text="จาก" /> {photos.length}{" "}
        <T text="ภาพที่นำมาแสดง" />
      </p>
    </div>
  );
}
