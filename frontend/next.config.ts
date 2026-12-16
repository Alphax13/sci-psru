import type { NextConfig } from "next";
import path from "node:path";
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: { root: path.resolve(__dirname, "..") },
};
export default config;
