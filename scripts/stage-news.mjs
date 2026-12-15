// Assemble a separate review database. Never change the running site.
import { DatabaseSync } from "node:sqlite";
import { existsSync, readFileSync, openSync, closeSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sanitize from "sanitize-html";
import * as he from "he";
import { parseDocument } from "htmlparser2";
import { findAll } from "domutils";

const dir = "data/archive";
const path = dir + "/review-" + Date.now() + ".sqlite";
const { posts, categories } = JSON.parse(
  readFileSync(dir + "/published.json", "utf8"),
);
const source = new DatabaseSync("data/faculty.sqlite", { readOnly: true });
closeSync(openSync(path, "wx", 0o600));
const review = new DatabaseSync(path);
const plain = (html) =>
  he
    .decode(
      sanitize(html.replace(/<br\s*\/?>|<\/(p|li|h[1-6]|div)>/gi, "\n"), {
        allowedTags: [],
        allowedAttributes: {},
      }),
    )
    .trim()
    .replace(/\n{3,}/g, "\n\n");
let covers = 0,
  needsReview = 0,
  links = 0;
try {
  review.exec("PRAGMA foreign_keys=ON; BEGIN;");
  review.exec(readFileSync("src/lib/cms/schema.sql", "utf8"));
  const content = review.prepare(
    "INSERT INTO content(section,code,payload,revision) VALUES(?,?,?,?)",
  );
  for (const row of source
    .prepare("SELECT * FROM content WHERE section<>'archive' ORDER BY rowid")
    .iterate()) {
    content.run(row.section, row.code, row.payload, row.revision);
  }
  for (const c of categories) {
    if (
      review.prepare("SELECT name FROM categories WHERE id=?").get(c.id)
        ?.name !== c.name
    )
      throw Error("Unverified category " + c.id);
  }
  const add = review.prepare(
    "INSERT INTO articles(id,title,body,category,state,published,updated,image,alt) VALUES(?,?,?,?,'draft',?,?,?,?)",
  );
  const associate = review.prepare(
    "INSERT INTO article_categories VALUES(?,?)",
  );
  for (const post of posts) {
    if (
      post.status !== "publish" ||
      post.content.protected !== false ||
      !Number.isSafeInteger(post.id)
    )
      throw Error("Invalid article");
    const title = plain(post.title.rendered);
    const html = post.content.rendered;
    const urls = new Set();
    for (const el of findAll(
      (e) => e.name === "a",
      parseDocument(html).children,
    )) {
      const href = el.attribs.href;
      if (!href || href.startsWith("#")) continue;
      try {
        const url = new URL(href, post.link);
        if (
          ["https:", "http:"].includes(url.protocol) &&
          !url.username &&
          !url.password
        )
          urls.add(url.href);
      } catch {
        continue;
      }
    }
    const body = [plain(html), ...urls].filter(Boolean).join("\n\n");
    if (urls.size) links++;
    const date = new Date(post.date_gmt + "Z").toISOString();
    if (!Number.isSafeInteger(post.featured_media))
      throw Error("Invalid media ID");
    const photo = dir + "/covers/" + post.featured_media + ".webp";
    const image = existsSync(photo) ? readFileSync(photo) : null;
    if (image) covers++;
    if (!body || !image || title.length > 300 || body.length > 80000)
      needsReview++;
    const [primary, ...others] = post.categories;
    add.run(
      post.id,
      title,
      body,
      primary,
      date,
      date,
      image,
      image ? title : "",
    );
    for (const id of others) associate.run(post.id, id);
    // Original HTML is retained for editorial review only and never rendered.
    content.run("archive", String(post.id), JSON.stringify(post), 1);
  }
  review.exec("COMMIT");
  console.log({ path, drafts: posts.length, covers, links, needsReview });
} finally {
  source.close();
  review.close();
}
execFileSync(process.execPath, ["scripts/export-sql.mjs"], {
  env: { ...process.env, CMS_DATABASE: path },
  stdio: "inherit",
});
