import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz abonelik verisi." },
      { status: 400 },
    );
  }

  try {
    const data = await hqVpsFetch("/hq/push/subscribe", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Push aboneliği kaydedilemedi.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
