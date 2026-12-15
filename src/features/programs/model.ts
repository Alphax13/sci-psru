import { z } from "zod";
import { programSchema, safeOfficialUrl } from "@/lib/validation/content";
import type { ProgramDetails, ProgramDocument } from "@/types/content";
export { programLevels } from "@/config/program-labels";
export function safeProgramDocument(
  value: string,
  kind: "viewer" | "pdf",
): boolean {
  const safe = safeOfficialUrl(value, [
    kind === "viewer" ? "drive.google.com" : "drive.usercontent.google.com",
  ]);
  if (!safe) return false;
  const url = new URL(safe);
  if (kind === "viewer")
    return /^\/file\/d\/[\w-]{20,100}\/view$/.test(url.pathname);
  return (
    url.pathname === "/uc" &&
    /^[\w-]{20,100}$/.test(url.searchParams.get("id") || "") &&
    url.searchParams.get("export") === "download" &&
    [...url.searchParams.keys()].every((key) => ["id", "export"].includes(key))
  );
}
const detailSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(80),
  overview: z.string().min(1).nullable(),
  overviewPage: z.number().int().positive().nullable(),
  careerPaths: z.array(z.string().min(1)).min(1).nullable(),
  careersPage: z.number().int().positive().nullable(),
});
const documentSchema = z.object({
  viewerUrl: z.string().refine((value) => safeProgramDocument(value, "viewer")),
  pdfUrl: z
    .string()
    .refine((value) => safeProgramDocument(value, "pdf"))
    .nullable(),
  title: z.string().min(1),
  status: z.enum(["checked", "review-required"]),
  note: z.string().nullable(),
  checkedAt: z.iso.datetime({ offset: true }),
  bytes: z.number().int().positive(),
});
export function parseProgramCatalog(
  base: unknown,
  details: unknown,
  evidence: unknown,
): { items: ProgramDetails[]; checkedAt: string } {
  const source = z
    .object({
      checkedAt: z.iso.datetime({ offset: true }),
      items: z.array(programSchema).min(1),
    })
    .parse(base);
  const extras = z
    .object({ records: z.record(z.string(), detailSchema) })
    .parse(details);
  const documents = z
    .object({ documents: z.record(z.string(), documentSchema) })
    .parse(evidence);
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const items = source.items.map((program): ProgramDetails => {
    const meta = extras.records[program.id];
    const document: ProgramDocument | null =
      documents.documents[program.id] ?? null;
    if (
      !safeOfficialUrl(program.url) ||
      !meta ||
      ids.has(program.id) ||
      slugs.has(meta.slug)
    )
      throw new Error("Invalid program identity or source");
    ids.add(program.id);
    slugs.add(meta.slug);
    if (document) {
      if (program.pdfUrl !== document.viewerUrl)
        throw new Error("Program document source mismatch");
      if (
        document.pdfUrl &&
        new URL(document.pdfUrl).searchParams.get("id") !==
          document.viewerUrl.split("/")[5]
      )
        throw new Error("Program document ID mismatch");
      if (
        document.status === "review-required" &&
        (document.pdfUrl || meta.overview || meta.careerPaths)
      )
        throw new Error(
          "Unreviewed document cannot support published summaries",
        );
    }
    if (
      (meta.overview &&
        (!meta.overviewPage || document?.status !== "checked")) ||
      (meta.careerPaths &&
        (!meta.careersPage || document?.status !== "checked"))
    )
      throw new Error("Program content requires a checked source page");
    return {
      ...program,
      pdfUrl: document?.status === "checked" ? program.pdfUrl : null,
      ...meta,
      document,
    };
  });
  const dates = [
    source.checkedAt,
    ...Object.values(documents.documents).map((d) => d.checkedAt),
  ];
  return {
    items,
    checkedAt: dates.sort((a, b) => Date.parse(b) - Date.parse(a))[0],
  };
}
