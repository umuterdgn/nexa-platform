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
    const action = body?.action;

    if (action !== "merge" && action !== "close") {
      return NextResponse.json(
        { ok: false, error: "Geçersiz PR aksiyonu. İzin verilenler: merge, close." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch(`/hq/prs/${encodeURIComponent(id)}/action`, {
      method: "POST",
      body: JSON.stringify({ action }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/prs/[id]/action] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "PR aksiyonu tamamlanamadı." },
      { status: 502 },
    );
  }
}

