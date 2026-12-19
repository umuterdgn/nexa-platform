import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqRenderedVideoResult } from "@/types/hq";

export const dynamic = "force-dynamic";

const ALLOWED_THEMES = ["dark_tech", "bold_editorial", "cinematic_broll"];
const ALLOWED_LANGS = ["tr", "en", "ar", "de"];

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
    const theme = ALLOWED_THEMES.includes(body?.theme) ? body.theme : "dark_tech";
    const lang = ALLOWED_LANGS.includes(body?.lang) ? body.lang : "tr";
    const headline =
      typeof body?.headline === "string" ? body.headline.trim() : "";

    const data = await hqVpsFetch<{ ok: boolean; video?: HqRenderedVideoResult }>(
      `/hq/projects/${encodeURIComponent(id)}/render-video`,
      {
        method: "POST",
        body: JSON.stringify({
          theme,
          lang,
          ...(headline ? { headline } : {}),
        }),
      },
    );

    return NextResponse.json({ ok: true, video: data?.video ?? null, data });
  } catch (err: any) {
    console.error("[POST /api/hq/projects/[id]/render-video] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Tanıtım videosu üretilemedi." },
      { status: 502 },
    );
  }
}
