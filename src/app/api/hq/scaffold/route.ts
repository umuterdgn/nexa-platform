import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

const ALLOWED_APP_TYPES = [
  "corporate_web",
  "ecommerce",
  "qr_menu",
  "erp_crm",
  "expo_mobile",
];

export async function POST(req: Request) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const repo_name = typeof body?.repo_name === "string" ? body.repo_name.trim() : "";
    const app_type = typeof body?.app_type === "string" ? body.app_type.trim() : "";
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    const is_private = body?.is_private !== false;

    if (!repo_name || !title || !ALLOWED_APP_TYPES.includes(app_type)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Proje başlığı, repo slug ve geçerli bir uygulama tipi (corporate_web, ecommerce, qr_menu, erp_crm, expo_mobile) zorunludur.",
        },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch("/hq/scaffold", {
      method: "POST",
      body: JSON.stringify({
        repo_name,
        app_type,
        title,
        description,
        is_private,
      }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/scaffold] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Ürün fabrikası başlatılamadı." },
      { status: 502 },
    );
  }
}

