// One-time, read-only capture. Only public posts, never admin or private data.
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { z } from "zod";

const root = "https://science.psru.ac.th/wp-json/wp/v2/";
const folder = "data/archive";
mkdirSync(folder, { recursive: true, mode: 0o700 });
function get(path) {
  const result = execFileSync(
    "curl",
    ["--fail", "--silent", "--show-error", "--max-time", "60", root + path],
    { encoding: "utf8", maxBuffer: 16000000 },
  );
  return JSON.parse(result);
}
const category = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
});
const post = z.object({
  id: z.number().int().positive(),
  status: z.literal("publish"),
  title: z.object({ rendered: z.string() }),
  content: z.object({ rendered: z.string(), protected: z.literal(false) }),
  link: z
    .url()
    .refine((link) => new URL(link).origin === "https://science.psru.ac.th"),
  categories: z.array(z.number().int().positive()),
  date_gmt: z.string(),
  featured_media: z.number().int(),
});
const categories = z
  .array(category)
  .parse(get("categories?per_page=100&_fields=id,name"));
const posts = [];
for (let page = 1; page <= 30; page++) {
  const batch = z
    .array(post)
    .parse(
      get(
        "posts?status=publish&orderby=id&order=asc&per_page=100&page=" +
          page +
          "&_fields=id,status,title,content,date_gmt,link,categories,featured_media",
      ),
    );
  posts.push(...batch);
  if (batch.length < 100) break;
}
if (!posts.length || new Set(posts.map((p) => p.id)).size !== posts.length)
  throw Error("Missing or duplicate records");
writeFileSync(
  folder + "/published.json",
  JSON.stringify({ categories, posts }),
  { mode: 0o600, flag: "wx" },
);
console.log(posts.length, "published articles saved");
