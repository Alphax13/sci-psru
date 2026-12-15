import { getPublicationConfig } from "./publication";

export function checkReleaseConfiguration(
  env: Record<string, string | undefined>,
  mode: "preview" | "production",
) {
  const issues: string[] = [];
  const publication = getPublicationConfig(env);
  if (env.SITE_URL && !publication.origin)
    issues.push(
      "SITE_URL must be a public HTTPS origin without path, query, credentials or custom port",
    );
  if (mode === "production" && !publication.indexable)
    issues.push(
      "Production indexing requires SITE_INDEXABLE=true and a valid SITE_URL after domain approval",
    );
  if (mode === "preview" && publication.indexable)
    issues.push("Preview must remain noindex; set SITE_INDEXABLE=false");
  for (const name of [
    "SITE_INDEXABLE",
    "WORDPRESS_ENABLED",
    "PROGRAMS_ENABLED",
    "RESEARCH_ENABLED",
    "SMART_TQF_ENABLED",
  ]) {
    if (env[name] !== undefined && !["true", "false"].includes(env[name]!))
      issues.push(`${name} must be true or false`);
  }
  const origins = {
    WORDPRESS_URL: "https://science.psru.ac.th",
    ADMISSION_URL: "https://reg.psru.ac.th",
    SMART_PORTAL_URL: "https://sciplatform.psru.ac.th",
    RESEARCH_PORTAL_URL: "https://sci-tech-research-portal.vercel.app",
  };
  for (const [name, allowed] of Object.entries(origins)) {
    if (!env[name]) continue;
    try {
      const url = new URL(env[name]!);
      if (
        url.origin !== allowed ||
        url.username ||
        url.password ||
        url.pathname !== "/" ||
        url.search ||
        url.hash
      )
        throw new Error("Invalid origin");
    } catch {
      issues.push(
        `${name} must use its audited HTTPS origin without credentials, path or query`,
      );
    }
  }
  const bounds: Record<string, number> = {
    CONTENT_TIMEOUT_MS: 15000,
    RESEARCH_TIMEOUT_MS: 15000,
    SMART_TIMEOUT_MS: 15000,
    CONTENT_REVALIDATE_SECONDS: 86400,
  };
  for (const [name, max] of Object.entries(bounds)) {
    if (
      env[name] !== undefined &&
      (!/^\d+$/.test(env[name]!) ||
        Number(env[name]) < 1 ||
        Number(env[name]) > max)
    )
      issues.push(`${name} must be an integer between 1 and ${max}`);
  }
  return {
    mode,
    configurationPassed: issues.length === 0,
    indexable: publication.indexable,
    issues,
    institutionalApproval: "not-assessed",
    manualChecks: [
      "Domain and production deployment approval",
      "Faculty content, curricula and required announcement review",
      "Image and logo usage rights",
      "Research source reuse/load agreement",
      "TQF published-record contract and publication permission before enabling documents",
      "Staging, accessibility and performance acceptance",
    ],
  };
}
