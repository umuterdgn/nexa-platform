import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const data = await hqVpsFetch<{ ok: boolean; output?: string }>("/hq/projects/sync-all", {
      method: "POST",
    });
    return NextResponse.json({ ok: true, output: data?.output || "", data });
  } catch (err: any) {
    console.error("[POST /api/hq/projects/sync-all] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Toplu repo senkronizasyonu başarısız." },
      { status: 502 },
    );
  }
}
