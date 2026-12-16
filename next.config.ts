import type { NextConfig } from "next";
import { getPublicationConfig } from "./src/config/publication";
const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  ...(process.env.STATIC_EXPORT === "true"
    ? { output: "export", trailingSlash: true, distDir: "out" }
    : { output: "standalone" }),
  outputFileTracingIncludes: {
    "/*": ["./src/lib/cms/schema.sql", "./node_modules/@img/**/*"],
  },
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    serverActions: { bodySizeLimit: "5mb" },
  },
  poweredByHeader: false,
  images: {
    unoptimized: process.env.STATIC_EXPORT === "true",
    remotePatterns: [],
  },
  async headers() {
    if (process.env.STATIC_EXPORT === "true") return [];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value:
              'camera=(), microphone=(), geolocation=(), autoplay=(self "https://www.youtube-nocookie.com")',
          },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://science.psru.ac.th; font-src 'self'; connect-src 'self'; frame-src 'self' https://www.youtube-nocookie.com/embed/x_nQ08CUACU; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`,
          },
          ...(getPublicationConfig().indexable
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
    ];
  },
};
if (process.env.STATIC_EXPORT === "true") delete nextConfig.headers;
export default nextConfig;
