type PublicationEnvironment = { SITE_URL?: string; SITE_INDEXABLE?: string };

// Configuration expresses an operator's intent; it is not institutional approval.
export function getPublicationConfig(
  env: PublicationEnvironment = {
    SITE_URL: process.env.SITE_URL,
    SITE_INDEXABLE: process.env.SITE_INDEXABLE,
  },
) {
  let origin: string | null = null;
  try {
    const url = new URL(env.SITE_URL || "");
    const host = url.hostname.toLowerCase();
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash &&
      /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(host) &&
      !host
        .split(".")
        .some((part) => !part || part.startsWith("-") || part.endsWith("-")) &&
      !/(^|\.)(localhost|local|internal|example|test|invalid)$/.test(host) &&
      !["example.com", "example.org", "example.net"].includes(host)
    )
      origin = url.origin;
  } catch {
    /* Invalid or unset URL stays preview-only. */
  }
  return {
    origin,
    indexable: env.SITE_INDEXABLE === "true" && origin !== null,
  };
}
