import { parseDocument, DomUtils } from "htmlparser2";
import type { AnyNode } from "domhandler";
import { plainText, safeOfficialUrl } from "@/lib/validation/content";

export { personnelSources } from "@/config/personnel-sources";

function hasClass(node: AnyNode, name: string): boolean {
  return (
    node.type === "tag" &&
    (node.attribs.class || "").split(/\s+/).includes(name)
  );
}

// Parse only the public page's rendered listing, never scripts or private payloads.
export function extractPersonnel(html: string, group: string, source: string) {
  const document = parseDocument(html);
  const root = DomUtils.findOne(
    (node) => node.attribs["data-elementor-type"] === "wp-page",
    document.children,
    true,
  );
  if (!root) throw new Error(`Missing public page content: ${source}`);
  let section: string | null = null;
  const records: {
    id: string;
    group: string;
    section: string | null;
    name: string;
    details: string[];
    email: string | null;
    source: string;
    sourceImage: string | null;
  }[] = [];
  function visit(node: AnyNode) {
    if (node.type !== "tag") return;
    if (/^h[1-6]$/.test(node.name)) {
      section = plainText(DomUtils.getInnerHTML(node)) || null;
    }
    if (hasClass(node, "jet-listing-grid__item")) {
      const fields = DomUtils.findAll(
        (child) => hasClass(child, "jet-listing-dynamic-field__content"),
        node.children,
      ).map((field) => plainText(DomUtils.getInnerHTML(field)));
      const [name, ...rest] = fields;
      const sourceId = node.attribs["data-post-id"];
      if (!name || !sourceId || !/^\d+$/.test(sourceId)) {
        throw new Error(`Invalid personnel listing: ${source}`);
      }
      const emailField = rest.find((field) => /^อีเมล\s*:/.test(field));
      const emailText = emailField?.replace(/^อีเมล\s*:\s*/, "").trim();
      const email =
        emailText && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailText)
          ? emailText
          : null;
      const img = DomUtils.findOne(
        (child) => child.name === "img",
        node.children,
        true,
      );
      const imageUrl = img?.attribs.src
        ? safeOfficialUrl(img.attribs.src)
        : null;
      records.push({
        id: `${group}-${sourceId}`,
        group,
        section,
        name,
        details: rest.filter((field) => field && !/^อีเมล\s*:/.test(field)),
        email,
        source,
        sourceImage:
          imageUrl &&
          new URL(imageUrl).pathname.startsWith("/wp-content/uploads/")
            ? imageUrl
            : null,
      });
      return;
    }
    for (const child of node.children) visit(child);
  }
  visit(root);
  if (!records.length || records.length > 300)
    throw new Error(`Unexpected listing size: ${source}`);
  if (new Set(records.map((record) => record.id)).size !== records.length) {
    throw new Error(`Duplicate listing IDs: ${source}`);
  }
  return records;
}
