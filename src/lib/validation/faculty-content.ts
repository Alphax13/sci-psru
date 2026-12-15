import sanitizeHtml from "sanitize-html";
import { parseDocument } from "htmlparser2";
import { findAll, removeElement, getInnerHTML } from "domutils";
import { localFacultyPath } from "@/config/faculty-routes";

export function sanitizeFacultyContent(
  html: string,
  assets: Record<string, string> = {},
) {
  const document = parseDocument(html);
  for (const element of findAll(
    (el) =>
      el.name === "h1" ||
      (el.attribs.class || "").includes("jet-breadcrumbs") ||
      ["script", "style", "form", "input"].includes(el.name),
    document.children,
  ))
    removeElement(element);
  return sanitizeHtml(getInnerHTML(document), {
    allowedTags: [
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "figure",
      "figcaption",
      "table",
      "thead",
      "tbody",
      "tr",
      "td",
      "th",
      "blockquote",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
      table: ["tabindex"],
    },
    allowedSchemes: ["https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      table: () => ({ tagName: "table", attribs: { tabindex: "0" } }),
      h3: "h2",
      h4: "h2",
      h5: "h2",
      h6: "h2",
      a: (_tag, attribs): sanitizeHtml.Tag => {
        const original = attribs.href || "";
        const href =
          assets[original] || localFacultyPath(original) || safeLink(original);
        return {
          tagName: href ? "a" : "span",
          attribs: href ? { href, rel: "noopener noreferrer" } : {},
        };
      },
      img: (_tag, attribs): sanitizeHtml.Tag => {
        const src = assets[attribs.src] || attribs.src || "";
        if (!/^\/images\/faculty\/[a-f0-9]{20}\.webp$/.test(src))
          return { tagName: "span", attribs: {} };
        return {
          tagName: "img",
          attribs: {
            src,
            alt: attribs.alt || "",
            loading: "lazy",
            ...(/^\d{1,5}$/.test(attribs.width || "")
              ? { width: attribs.width }
              : {}),
            ...(/^\d{1,5}$/.test(attribs.height || "")
              ? { height: attribs.height }
              : {}),
          },
        };
      },
    },
    exclusiveFilter: (frame) =>
      frame.tag === "a" &&
      !frame.text.trim() &&
      frame.mediaChildren.length === 0,
  }).replace(/<(p|figure)>\s*<\/\1>/g, "");
}

function safeLink(value: string): string | null {
  if (/^\/(?!\/)[A-Za-z0-9/?=&#%._-]+$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.port) return null;
    if (["mailto:", "tel:"].includes(url.protocol)) return url.href;
    if (url.protocol !== "https:") return null;
    // Migrated content must never send users back to a faculty HTML page.
    if (url.hostname === "science.psru.ac.th") return null;
    return url.href;
  } catch {
    return null;
  }
}
