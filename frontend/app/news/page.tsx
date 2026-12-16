import { Suspense } from "react";
import News from "@php/components/news-page";
import "@/app/news/news.css";
export const metadata = { title: "ข่าวสารและกิจกรรม" };
export default function Page() {
  return (
    <Suspense>
      <News />
    </Suspense>
  );
}
