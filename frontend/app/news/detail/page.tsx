import { Suspense } from "react";
import Article from "@php/components/article";
export const metadata = { title: "ข่าวสาร" };
export default function Page() {
  return (
    <Suspense>
      <Article />
    </Suspense>
  );
}
