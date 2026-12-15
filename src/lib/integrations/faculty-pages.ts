import "server-only";
import { z } from "zod";
import { values, checkedAt } from "@/lib/cms/db";
import { sanitizeFacultyContent } from "@/lib/validation/faculty-content";

const documentSchema = z.object({
  group: z.string(),
  task: z.string(),
  title: z.string().min(1),
  source: z.url(),
  url: z
    .string()
    .regex(/^\/files\/faculty\/[a-f0-9]{20}\.(pdf|docx?|xlsx?|zip)$/)
    .nullable(),
});
const pageSchema = z.object({
  id: z.number().int().positive(),
  path: z.string().regex(/^\/[a-z0-9/-]+$/),
  title: z.string().min(1),
  source: z
    .url()
    .refine((value) => new URL(value).hostname === "science.psru.ac.th"),
  html: z.string().max(1_000_000),
  kind: z.enum(["page", "downloads", "gallery"]),
  documents: z.array(documentSchema).max(200),
  date: z.iso.datetime().nullable(),
});
const schema = z.object({
  checkedAt: z.iso.datetime(),
  pages: z.array(pageSchema).max(50),
});
export function getFacultyPages() {
  const parsed = schema.safeParse({
    checkedAt: checkedAt("pages"),
    pages: values("pages"),
  });
  if (!parsed.success)
    return { state: "unavailable" as const, checkedAt: null, pages: [] };
  return {
    state: "cached" as const,
    checkedAt: parsed.data.checkedAt,
    pages: parsed.data.pages.map((page) => ({
      ...page,
      html: sanitizeFacultyContent(page.html),
    })),
  };
}
