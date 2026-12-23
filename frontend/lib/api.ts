"use client";
import { useEffect, useState } from "react";
import type { UniversityService } from "@/components/university-services";
import initial from "../data/site.json";
import type { NewsPage, ContentResult, NewsCategory } from "@/types/content";
export type SiteData = Omit<
  typeof initial,
  "news" | "researchNews" | "categories"
> & {
  downloads?: import("@/features/faculty/downloads").Change[];
  news: NewsPage;
  loadingNews?: boolean;
  universityServices?: UniversityService[];
  researchNews: NewsPage;
  categories: ContentResult<NewsCategory>;
};
export const apiBase = process.env.NEXT_PUBLIC_CMS_API_URL || "/sci-api/api/v1";
export function useApi<T>(path: string, fallback: T) {
  const [state, setState] = useState({
    data: fallback,
    error: null as string | null,
    loading: true,
    status: 0,
  });
  useEffect(() => {
    const controller = new AbortController();
    fetch(apiBase + path, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok)
          throw Object.assign(Error("ไม่สามารถโหลดข้อมูลล่าสุดได้"), {
            status: r.status,
          });
        return r.json() as Promise<T>;
      })
      .then((data) =>
        setState({ data, error: null, loading: false, status: 200 }),
      )
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({
            data: fallback,
            error:
              error instanceof Error ? error.message : "ไม่สามารถโหลดข้อมูลได้",
            loading: false,
            status:
              typeof error === "object" && error && "status" in error
                ? Number(error.status)
                : 0,
          });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return state;
}
let sitePromise: Promise<SiteData> | null = null;
let siteFetchedAt = 0;
export function useSite() {
  const [site, setSite] = useState<SiteData>({
    ...initial,
    loadingNews: true,
  } as SiteData);
  useEffect(() => {
    if (Date.now() - siteFetchedAt > 60000) sitePromise = null;
    if (!sitePromise) siteFetchedAt = Date.now();
    sitePromise ??= fetch(apiBase + "/site", {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    }).then(async (r) => {
      if (!r.ok) throw Error();
      return r.json() as Promise<SiteData>;
    });
    let active = true;
    sitePromise
      .then((value) => {
        if (active) setSite(value);
      })
      .catch(() => {
        sitePromise = null;
        if (active)
          setSite({
            ...initial,
            news: {
              ...initial.news,
              state: "unavailable",
              message: "ไม่สามารถโหลดข่าวล่าสุดได้ในขณะนี้",
            },
            researchNews: {
              ...initial.researchNews,
              state: "unavailable",
              message: "ไม่สามารถโหลดข่าวล่าสุดได้ในขณะนี้",
            },
          } as SiteData);
      });
    return () => {
      active = false;
    };
  }, []);
  return site;
}
let token = "";
export class LoginThrottle extends Error {
  constructor(readonly seconds: number) {
    super("พยายามเข้าสู่ระบบหลายครั้งเกินไป กรุณารอก่อนลองอีกครั้ง");
  }
}

export async function mutate(
  path: string,
  body: FormData | Record<string, unknown>,
) {
  if (!token) {
    const r = await fetch(apiBase + "/csrf", {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!r.ok) throw Error("ไม่สามารถเริ่มเซสชันได้");
    token = (await r.json()).token;
  }
  const form = body instanceof FormData;
  const r = await fetch(apiBase + path, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      "X-CSRF-TOKEN": token,
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? body : JSON.stringify(body),
  });
  if (r.status === 419) token = "";
  if (path === "/login" && r.status === 429) {
    const seconds = Number(r.headers.get("Retry-After"));
    throw new LoginThrottle(
      Number.isInteger(seconds) && seconds > 0 ? seconds : 0,
    );
  }
  const result = await r.json();
  if (!r.ok) throw Error(result.message || "บันทึกไม่สำเร็จ");
  if (path === "/login" || path === "/logout") token = "";
  return result;
}
