import { db } from "@/lib/cms/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    db().prepare("SELECT 1").get();
    return Response.json({ status: "ok", database: "ok" }, { headers });
  } catch {
    console.error("SCI PSRU health check: database unavailable");
    return Response.json(
      { status: "unavailable", database: "unavailable" },
      { status: 503, headers },
    );
  }
}
