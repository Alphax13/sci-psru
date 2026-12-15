import { z } from "zod";
import sanitizeHtml from "sanitize-html";
import { decode } from "he";
export function safeOfficialUrl(
  value: string,
  hosts = ["science.psru.ac.th"],
): string | null {
  try {
    const u = new URL(value);
    return u.protocol === "https:" &&
      hosts.includes(u.hostname) &&
      !u.username &&
      !u.password &&
      !u.port
      ? u.href
      : null;
  } catch {
    return null;
  }
}
export const plainText = (html: string) =>
  decode(sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }))
    .replace(/\s+/g, " ")
    .trim();
const rendered = z.object({ rendered: z.string() });
export const wpPost = z
  .object({
    id: z.number().int(),
    status: z.literal("publish"),
    title: rendered,
    excerpt: rendered,
    date_gmt: z.string(),
    slug: z.string(),
    link: z.string(),
    _embedded: z
      .object({
        "wp:featuredmedia": z
          .array(
            z
              .object({
                source_url: z.string().optional(),
                alt_text: z.string().optional(),
              })
              .passthrough(),
          )
          .optional(),
        "wp:term": z
          .array(
            z.array(
              z
                .object({
                  id: z.number(),
                  name: z.string(),
                  taxonomy: z.string(),
                })
                .passthrough(),
            ),
          )
          .optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();
export const programSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.enum(["bachelor", "master", "doctoral"]),
  year: z.number().int(),
  admissionStatus: z.literal("unknown"),
  url: z.string(),
  pdfUrl: z.string().nullable(),
});
