import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const goal = typeof body?.goal === "string" ? body.goal.trim() : "";

    if (!name || !goal) {
      return NextResponse.json(
        { ok: false, error: "Otomasyon adı ve hedef açıklaması zorunludur." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch("/hq/automations/draft", {
      method: "POST",
      body: JSON.stringify({ name, goal }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/automations/draft] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Otomasyon taslağı oluşturulamadı." },
      { status: 502 },
    );
  }
}

