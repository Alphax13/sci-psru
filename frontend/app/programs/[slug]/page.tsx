import Detail from "@php/components/program-detail";
import data from "@php/data/site.json";
import "@/app/programs/programs.css";
export const dynamicParams = false;
export function generateStaticParams() {
  return data.programs.items.map((p) => ({ slug: p.slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <Detail slug={(await params).slug} />;
}
