import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

const ALLOWED_PLATFORMS = ["instagram", "linkedin", "x", "facebook", "youtube"];

export async function POST(req: Request) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const project_name = typeof body?.project_name === "string" ? body.project_name.trim() : "";
    const platform = typeof body?.platform === "string" ? body.platform.trim().toLowerCase() : "";
    const account_id = typeof body?.account_id === "string" ? body.account_id.trim() : "";
    const access_token = typeof body?.access_token === "string" ? body.access_token.trim() : "";
    const account_label = typeof body?.account_label === "string" ? body.account_label.trim() : "";

    if (!project_name || !ALLOWED_PLATFORMS.includes(platform) || !account_id || !access_token) {
      return NextResponse.json(
        {
          ok: false,
          error: "Proje adı, geçerli platform, Hesap/Sayfa ID ve Access Token zorunludur.",
        },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch("/hq/social-accounts", {
      method: "POST",
      body: JSON.stringify({
        project_name,
        platform,
        account_id,
        access_token,
        account_label: account_label || account_id,
      }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/social-accounts] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Sosyal medya hesabı bağlanamadı." },
      { status: 502 },
    );
  }
}

