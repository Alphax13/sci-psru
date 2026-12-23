"use client";
import { useSite } from "@php/lib/api";
import { NewsCenter } from "@/components/home/news-center";
import { ProgramExplorer } from "@/components/home/program-explorer";
import { ResearchSection } from "@/components/home/research-section";
import { SmartSection } from "@/components/home/smart-section";
import type {
  ContentResult,
  NewsItem,
  ProgramDetails,
  SmartService,
} from "@/types/content";
export function News() {
  const site = useSite();
  if (site.loadingNews)
    return (
      <div role="status" className="loading-state">
        กำลังโหลดข่าวสารและกิจกรรม…
        <div className="skeleton" />
      </div>
    );
  return <NewsCenter result={site.news} />;
}
export function Programs() {
  return (
    <ProgramExplorer
      result={useSite().programs as ContentResult<ProgramDetails>}
    />
  );
}
export function Research() {
  return (
    <ResearchSection
      result={useSite().researchNews as ContentResult<NewsItem>}
    />
  );
}
export function Smart() {
  const state = useSite();
  return (
    <SmartSection
      result={state.services as ContentResult<SmartService>}
      university={state.universityServices}
    />
  );
}
