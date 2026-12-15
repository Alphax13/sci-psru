import type { NextConfig } from "next";
import { getPublicationConfig } from "./src/config/publication";
const nextConfig: NextConfig = {
  ...(process.env.STATIC_EXPORT === "true"
    ? { output: "export", trailingSlash: true, distDir: "out" }
    : {}),
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  images: {
    unoptimized: process.env.STATIC_EXPORT === "true",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "science.psru.ac.th",
        pathname: "/wp-content/uploads/**",
        search: "",
      },
    ],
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
