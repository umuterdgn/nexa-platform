import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function PATCH(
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
    const status = body?.status;

    if (status !== "active" && status !== "paused") {
      return NextResponse.json(
        { ok: false, error: "Geçersiz durum. İzin verilenler: active, paused." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch(`/hq/social-accounts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[PATCH /api/hq/social-accounts/[id]] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Hesap durumu güncellenemedi." },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const data = await hqVpsFetch(`/hq/social-accounts/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[DELETE /api/hq/social-accounts/[id]] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Sosyal medya hesabı silinemedi." },
      { status: 502 },
    );
  }
}

