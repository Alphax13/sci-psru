"use client";
import Link from "next/link";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container section prose" id="main">
      <h1>ไม่สามารถแสดงหน้านี้ได้ในขณะนี้</h1>
      <p>กรุณาลองใหม่อีกครั้ง หรือกลับไปหน้าแรก</p>
      <button className="button" onClick={reset}>
        ลองอีกครั้ง
      </button>
      <Link className="text-link" href="/">
        กลับหน้าแรก
      </Link>
    </main>
  );
}
