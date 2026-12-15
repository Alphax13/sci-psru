import { parseDocument, DomUtils } from "htmlparser2";
import { isTag, type Element, type AnyNode } from "domhandler";
import { z } from "zod";
import { plainText, safeOfficialUrl } from "@/lib/validation/content";
import { researchIndexCodes } from "./query";
import type {
  ResearchItem,
  ResearchPage,
  ResearchQuery,
} from "@/types/content";
export const publicResearchOrigin =
  "https://sci-tech-research-portal.vercel.app";
const elements = (nodes: AnyNode[], name?: string) =>
  DomUtils.findAll((el) => !name || el.name === name, nodes);
const children = (node: Element, name: string) =>
  node.children.filter((n): n is Element => isTag(n) && n.name === name);
const text = (node?: AnyNode) =>
  node ? plainText(DomUtils.textContent(node)) : "";
function hidden(node: AnyNode) {
  for (let current: AnyNode | null = node; current; current = current.parent) {
    if (
      isTag(current) &&
      (current.name === "template" ||
        "hidden" in current.attribs ||
        current.attribs["aria-hidden"] === "true" ||
        /display\s*:\s*none/i.test(current.attribs.style || ""))
    )
      return true;
  }
  return false;
}
export function researchDetailUrl(value: string): string | null {
  try {
    const url = new URL(value, publicResearchOrigin);
    const safe = safeOfficialUrl(url.href, [
      "sci-tech-research-portal.vercel.app",
    ]);
    return safe &&
      /^\/research\/[a-z0-9]{20,40}$/.test(url.pathname) &&
      !url.search &&
      !url.hash
      ? safe
      : null;
  } catch {
    return null;
  }
}
const itemSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{20,40}$/),
  title: z.string().min(1).max(1500),
  year: z.number().int().min(1900).max(2099).nullable(),
  indexLabel: z.string().max(100).nullable(),
  journal: z.string().max(1000).nullable(),
  url: z.string().refine((value) => Boolean(researchDetailUrl(value))),
});
export function parsePublicResearchHtml(
  html: string,
  query: ResearchQuery,
): Pick<ResearchPage, "items" | "filters" | "pages" | "outOfRange"> {
  if (html.length > 2_000_000)
    throw new Error("Research response exceeds contract limit");
  const dom = parseDocument(html, { decodeEntities: true });
  const byId = new Map(
    elements(dom.children)
      .filter((n) => n.attribs.id)
      .map((n) => [n.attribs.id, n]),
  );
  // React's public streamed DOM fragments are relocated without evaluating any script.
  const relocations = [
    ...html.matchAll(/\$(RS|RC)\("([SB]:[0-9a-z]+)","([SPB]:[0-9a-z]+)"\)/g),
  ];
  if (relocations.length > 500) throw new Error("Unexpected streamed document");
  for (const match of relocations) {
    const source = byId.get(match[1] === "RS" ? match[2] : match[3]);
    const target = byId.get(match[1] === "RS" ? match[3] : match[2]);
    if (
      !source ||
      !target ||
      !["div", "svg"].includes(source.name) ||
      target.name !== "template"
    )
      continue;
    for (const child of [...source.children]) {
      DomUtils.removeElement(child);
      DomUtils.prepend(target, child);
    }
    DomUtils.removeElement(target);
    DomUtils.removeElement(source);
  }
  for (const node of elements(dom.children).filter((n) =>
    ["script", "style", "noscript"].includes(n.name),
  ))
    DomUtils.removeElement(node);
  for (const node of elements(dom.children).filter(
    (n) =>
      "hidden" in n.attribs ||
      n.attribs["aria-hidden"] === "true" ||
      /display\s*:\s*none/i.test(n.attribs.style || ""),
  ))
    DomUtils.removeElement(node);
  const form = elements(dom.children, "form").find(
    (n) =>
      n.attribs.action === "/research" &&
      n.attribs.method?.toLowerCase() === "get" &&
      !hidden(n),
  );
  if (
    !form ||
    !elements(dom.children, "h1").some(
      (n) => !hidden(n) && text(n).includes("ผลงานวิจัย"),
    )
  )
    throw new Error("Public research list contract changed");
  const yearSelect = elements(form.children, "select").find(
    (n) => n.attribs.name === "year",
  );
  const indexSelect = elements(form.children, "select").find(
    (n) => n.attribs.name === "index",
  );
  if (!yearSelect || !indexSelect)
    throw new Error("Research filters unavailable");
  const years = [
    ...new Set(
      elements(yearSelect.children, "option")
        .map((n) => n.attribs.value)
        .filter((v) => /^(19|20)\d{2}$/.test(v))
        .map(Number),
    ),
  ];
  const indexes = elements(indexSelect.children, "option")
    .filter((n) => researchIndexCodes.some((code) => code === n.attribs.value))
    .map((n) => ({ value: n.attribs.value, label: text(n) }));
  if (!years.length || !indexes.length)
    throw new Error("Research filter schema changed");
  const items: ResearchItem[] = [];
  const seen = new Set<string>();
  for (const card of elements(dom.children, "a").filter(
    (n) => !hidden(n) && elements(n.children, "h3").length === 1,
  )) {
    const url = researchDetailUrl(card.attribs.href || "");
    if (!url || seen.has(url)) continue;
    if (elements(card.children, "template").length)
      throw new Error("Incomplete public research card");
    const meta = children(card, "div")[0];
    const labels = meta ? children(meta, "span") : [];
    const rawYear = text(labels[1]);
    const indexLabel = text(labels[0]);
    const item = itemSchema.parse({
      id: new URL(url).pathname.split("/")[2],
      title: text(elements(card.children, "h3")[0]),
      year: /^(19|20)\d{2}$/.test(rawYear) ? Number(rawYear) : null,
      indexLabel: indexes.some((o) => o.label === indexLabel)
        ? indexLabel
        : null,
      journal: text(children(card, "p")[0]) || null,
      url,
    });
    seen.add(url);
    items.push(item);
  }
  const empty = elements(dom.children).some(
    (n) =>
      !hidden(n) &&
      ["h2", "h3", "p"].includes(n.name) &&
      /ไม่พบผลงานวิจัย/.test(text(n)),
  );
  if (!items.length && !empty)
    throw new Error("Research results contract changed");
  const pages = [
    ...new Set(
      elements(dom.children, "a")
        .filter((n) => !hidden(n))
        .flatMap((n) => {
          try {
            const url = new URL(n.attribs.href || "", publicResearchOrigin);
            if (
              url.origin !== publicResearchOrigin ||
              url.pathname !== "/research"
            )
              return [];
            const page = url.searchParams.get("page") || "";
            return /^[1-9]\d{0,3}$/.test(page) ? [Number(page)] : [];
          } catch {
            return [];
          }
        }),
    ),
  ].sort((a, b) => a - b);
  return {
    items,
    filters: { years, indexes },
    pages,
    outOfRange: query.page > 1 && !items.length,
  };
}
