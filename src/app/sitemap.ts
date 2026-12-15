import { db } from "@/lib/cms/db";
export const dynamic = "force-dynamic";
import type { MetadataRoute } from "next";
import { getPrograms } from "@/lib/integrations/programs";
import { getPublicationConfig } from "@/config/publication";
import { getFacultyPages } from "@/lib/integrations/faculty-pages";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { indexable, origin } = getPublicationConfig();
  if (!indexable) return [];
  const result = await getPrograms();
  return [
    "/",
    "/news",
    ...db()
      .prepare("SELECT id FROM articles WHERE state='published'")
      .all()
      .map((r) => "/news/" + r.id),
    "/programs",
    "/personnel",
    "/research",
    "/services",
    "/gallery",
    ...getFacultyPages().pages.map((page) => page.path),
    ...result.items.map((p) => `/programs/${p.slug}`),
    "/accessibility",
  ].map((path) => ({
    url: new URL(path, origin!).href,
  }));
}
