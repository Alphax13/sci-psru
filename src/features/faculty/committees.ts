import { parseDocument, DomUtils } from "htmlparser2";

export type CommitteeGroup = {
  title: string;
  members: { name: string; position: string }[];
};

// Presentation adapter only: preserve source spelling and membership order.
export function parseCommittees(html: string): CommitteeGroup[] | null {
  const document = parseDocument(html);
  const groups: CommitteeGroup[] = [];
  for (const node of document.children) {
    if (node.type !== "tag") continue;
    if (node.name === "h2") {
      groups.push({ title: DomUtils.textContent(node).trim(), members: [] });
    } else if (node.name === "ol") {
      const group = groups.at(-1);
      if (!group) return null;
      const items = DomUtils.findAll(
        (element) => element.name === "li",
        node.children,
      );
      for (const item of items) {
        const text = DomUtils.textContent(item).replace(/\s+/gu, " ").trim();
        const match = text.match(
          /^(.*?)\s+(?:เป็น)?((?:รอง)?ประธานกรรมการ|กรรมการ.*|ผู้ช่วยเลขานุการ)$/u,
        );
        if (!match?.[1] || !match[2]) return null;
        group.members.push({ name: match[1], position: match[2] });
      }
    } else return null;
  }
  return groups.length &&
    groups.every((group) => group.title && group.members.length)
    ? groups
    : null;
}
