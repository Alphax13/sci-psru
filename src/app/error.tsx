"use client";
import { T } from "@/components/language";
import Link from "next/link";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container section prose" id="main">
      <h1>
        <T text="ไม่สามารถแสดงหน้านี้ได้ในขณะนี้" />
      </h1>
      <p>
        <T text="กรุณาลองใหม่อีกครั้ง หรือกลับไปหน้าแรก" />
      </p>
      <button className="button" onClick={reset}>
        <T text="ลองอีกครั้ง" />
      </button>
      <Link className="text-link" href="/">
        <T text="กลับหน้าแรก" />
      </Link>
    </main>
  );
}
