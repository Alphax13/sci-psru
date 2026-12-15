"use client";
import { useSearchParams } from "next/navigation";
import { parseProgramQuery, filterPrograms } from "./query";
import { CatalogControls, CatalogResults } from "./catalog";
import type { ProgramDetails } from "@/types/content";

export function StaticCatalog({ programs }: { programs: ProgramDetails[] }) {
  const params = useSearchParams();
  const query = parseProgramQuery(Object.fromEntries(params));
  return (
    <>
      <CatalogControls
        key={params.toString()}
        query={query}
        programs={programs}
      />
      <CatalogResults
        programs={filterPrograms(programs, query)}
        query={query}
      />
    </>
  );
}
