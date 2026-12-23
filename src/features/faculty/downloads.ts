export type Original = {
  title: string;
  group: string;
  task: string;
  url: string | null;
};
export type Change = {
  code: string;
  revision: number;
  data: {
    title: string;
    category: string;
    ext: string;
    size: number;
    removed?: boolean;
    published: boolean;
  };
};
export function catalog(
  originals: Original[],
  changes: Change[],
  base: string,
) {
  const rows = new Map(
    originals.map((doc, i) => {
      const code = doc.url?.split("/").pop()?.split(".")[0] || "missing" + i;
      return [
        code,
        {
          code,
          revision: 0,
          title: doc.title,
          category: doc.task || doc.group || "เอกสารทั่วไป",
          group: doc.group,
          url: doc.url,
          ext: doc.url?.split(".").pop() || "",
          size: 0,
          published: true,
        },
      ];
    }),
  );
  for (const { code, revision, data } of changes) {
    if (data.removed) {
      rows.delete(code);
      continue;
    }
    const old = rows.get(code);
    rows.set(code, {
      ...data,
      code,
      revision,
      group: old?.group || "",
      url: data.ext ? base + "/" + code : old?.url || null,
      ext: data.ext || old?.ext || "",
    });
  }
  return Array.from(rows.values()).sort(
    (a, b) =>
      a.category.localeCompare(b.category, "th") ||
      a.title.localeCompare(b.title, "th"),
  );
}
export type Entry = ReturnType<typeof catalog>[number];
export function matches(row: Entry, q: string, category: string) {
  return (
    (!category || category === row.category) &&
    [row.title, row.group, row.category, row.ext]
      .join(" ")
      .normalize()
      .toLowerCase()
      .includes(q.trim().normalize().toLowerCase())
  );
}
