import Faculty from "@php/components/faculty-page";
import data from "@php/data/site.json";
export const dynamicParams = false;
export function generateStaticParams() {
  return data.pages.pages.map((p) => ({ slug: p.path.slice(1).split("/") }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return <Faculty slug={(await params).slug} />;
}
