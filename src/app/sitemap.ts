export const dynamic = "force-static";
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
