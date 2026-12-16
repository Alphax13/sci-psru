import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    "backend/**",
    ".tools/**",
    "deploy/**",
    "frontend/.next/**",
    "frontend/out/**",
    "frontend/public/**",
    ".next/**",
    ".next-static/**",
    "out/**",
    "artifacts/**",
    "next-env.d.ts",
    "test-results/**",
  ]),
]);
