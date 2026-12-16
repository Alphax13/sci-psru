"use client";
import { useSite } from "@php/lib/api";
import { PersonnelDirectory } from "@/features/personnel/directory";
import { StaticCatalog } from "@/features/programs/static-catalog";
import type { getPersonnel } from "@/lib/integrations/personnel";
import type { ProgramDetails } from "@/types/content";
export function LivePersonnel() {
  return (
    <PersonnelDirectory
      result={useSite().personnel as ReturnType<typeof getPersonnel>}
    />
  );
}
export function LiveCatalog() {
  return (
    <StaticCatalog programs={useSite().programs.items as ProgramDetails[]} />
  );
}
