import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqTaskStatus } from "@/types/hq";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: HqTaskStatus[] = ["todo", "in_progress", "done"];

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const status = body?.status as HqTaskStatus;

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Geçersiz görev durumu. İzin verilenler: todo, in_progress, done.",
        },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch(`/hq/tasks/${encodeURIComponent(id)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/tasks/[id]/status] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Görev durumu güncellenemedi." },
      { status: 502 },
    );
  }
}

