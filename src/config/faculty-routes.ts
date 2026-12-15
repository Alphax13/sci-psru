// Public page IDs and links verified against the faculty REST API on 2026-12-14.
export const facultyPageRoutes = [
  { id: 131, sourcePath: "/history/", path: "/about/history" },
  { id: 262, sourcePath: "/vision/", path: "/about/vision" },
  { id: 503, sourcePath: "/structure/", path: "/about/structure" },
  { id: 437, sourcePath: "/symbol/", path: "/about/symbol" },
  { id: 533, sourcePath: "/board/", path: "/about/board" },
  { id: 3447, sourcePath: "/ข้อมูลสาธารณะ/", path: "/public-information" },
  { id: 1000, sourcePath: "/download/", path: "/downloads" },
  { id: 607, sourcePath: "/contact/", path: "/contact" },
  { id: 4347, sourcePath: "/booklet/", path: "/publications" },
  { id: 3557, sourcePath: "/sci-tech-psru/", path: "/learning-media" },
] as const;

export function localFacultyPath(value: string): string | null {
  try {
    const url = new URL(value, "https://science.psru.ac.th");
    if (
      url.hostname !== "science.psru.ac.th" ||
      url.username ||
      url.password ||
      url.port ||
      !["http:", "https:"].includes(url.protocol)
    )
      return null;
    const path = `/${decodeURIComponent(url.pathname).split("/").filter(Boolean).join("/")}/`;
    if (path === "//") return "/";
    const page = facultyPageRoutes.find((item) => item.sourcePath === path);
    if (page) return page.path;
    const existing: Record<string, string> = {
      "/gallery/": "/gallery",
      "/executive/": "/personnel?group=executive",
      "/chairman_major/": "/personnel?group=chairs",
      "/staff_academic/": "/personnel?group=academic",
      "/staff_support/": "/personnel?group=support",
      "/program/": "/programs",
      "/courses-offered/": "/programs",
      "/category/news/": "/news?category=8",
      "/category/activity-news/": "/news?category=9",
      "/category/research-news/": "/news?category=7",
      "/category/academic-news/": "/news?category=1",
      "/category/procurement-news/": "/news?category=10",
      "/category/job-news/": "/news?category=11",
      "/category/media/": "/news?category=15",
    };
    return existing[path] ?? null;
  } catch {
    return null;
  }
}
