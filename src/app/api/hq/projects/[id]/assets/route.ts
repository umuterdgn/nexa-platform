import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Geçersiz proje kimliği." },
      { status: 400 },
    );
  }

  let body: { filename?: unknown; base64?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON gövdesi." },
      { status: 400 },
    );
  }

  const filename =
    typeof body.filename === "string" ? body.filename.trim() : "";
  const base64 = typeof body.base64 === "string" ? body.base64.trim() : "";

  if (!filename || !base64) {
    return NextResponse.json(
      { ok: false, error: "filename ve base64 alanları zorunludur." },
      { status: 400 },
    );
  }

  try {
    const data = await hqVpsFetch(
      `/hq/projects/${encodeURIComponent(id)}/assets`,
      {
        method: "POST",
        body: JSON.stringify({ filename, base64 }),
      },
    );
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Medya dosyası yüklenemedi.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
