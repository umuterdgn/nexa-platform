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
    const url = typeof body?.url === "string" ? body.url.trim() : "";

    if (!url || !/^https?:\/\//i.test(url)) {
      return NextResponse.json(
        { ok: false, error: "Geçerli bir https:// URL adresi giriniz." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch("/hq/qa-browser", {
      method: "POST",
      body: JSON.stringify({ url }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/qa-browser] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Canlı görsel QA testi çalıştırılamadı." },
      { status: 502 },
    );
  }
}

