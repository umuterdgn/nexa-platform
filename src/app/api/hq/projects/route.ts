import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqProject } from "@/types/hq";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const data = await hqVpsFetch<{ ok: boolean; projects: HqProject[] }>("/hq/projects");
    return NextResponse.json(
      {
        ok: true,
        projects: Array.isArray(data?.projects) ? data.projects : [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err: any) {
    console.error("[GET /api/hq/projects] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Projeler alınamadı." },
      { status: 502 },
    );
  }
}
