import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  try {
    const data = await hqVpsFetch("/hq/push/test", {
      method: "POST",
      body: JSON.stringify({}),
    });
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Test bildirimi gönderilemedi.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
