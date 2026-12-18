import { records } from "./db";
import type { Change } from "@/features/faculty/downloads";
export function downloadChanges(admin: boolean): Change[] {
  const rows = records("downloads") as unknown as Change[];
  if (admin) return rows;
  return rows
    .filter((r) => r.data.published || r.code.length === 20)
    .map((row) =>
      row.data.published
        ? row
        : {
            code: row.code,
            revision: 0,
            data: {
              published: false,
              title: "",
              category: "",
              ext: "",
              size: 0,
            },
          },
    );
}
