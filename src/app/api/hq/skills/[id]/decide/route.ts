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
    const decision = body?.decision;

    if (decision !== "active" && decision !== "rejected") {
      return NextResponse.json(
        { ok: false, error: "Geçersiz yetenek kararı. İzin verilenler: active, rejected." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch(`/hq/skills/${encodeURIComponent(id)}/decide`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/skills/[id]/decide] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Yetenek kararı iletilemedi." },
      { status: 502 },
    );
  }
}

