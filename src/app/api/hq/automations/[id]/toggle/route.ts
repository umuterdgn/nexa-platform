import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    if (typeof body?.active !== "boolean") {
      return NextResponse.json(
        { ok: false, error: "Geçersiz payload: active boolean olmalıdır." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch(`/hq/automations/${encodeURIComponent(id)}/toggle`, {
      method: "POST",
      body: JSON.stringify({ active: body.active }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/automations/[id]/toggle] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Otomasyon durumu değiştirilemedi." },
      { status: 502 },
    );
  }
}

