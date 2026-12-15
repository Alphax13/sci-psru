// Evaluated on the server at build time; no credentials are exposed.
export const staticExport = process.env.STATIC_EXPORT === "true";
