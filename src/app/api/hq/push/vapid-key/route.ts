import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  try {
    const data = await hqVpsFetch<{
      ok?: boolean;
      publicKey?: string;
      public_key?: string;
      vapidPublicKey?: string;
    }>("/hq/push/vapid-key");

    const publicKey =
      data?.publicKey || data?.public_key || data?.vapidPublicKey || "";

    if (!publicKey) {
      return NextResponse.json(
        { ok: false, error: "VAPID public key alınamadı." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, publicKey });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "VAPID anahtarı alınamadı.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
