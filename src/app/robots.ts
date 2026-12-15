export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { getPublicationConfig } from "@/config/publication";
export default function robots(): MetadataRoute.Robots {
  const { indexable: enabled, origin } = getPublicationConfig();
  return {
    rules: {
      userAgent: "*",
      ...(enabled ? { allow: ["/", "/wp-admin/admin-ajax.php"], disallow: ["/wp-admin/", "/sci-v2-site/"] } : { disallow: "/" }),
    },
    ...(enabled ? { sitemap: new URL("/sitemap.xml", origin!).href } : {}),
  };
}
