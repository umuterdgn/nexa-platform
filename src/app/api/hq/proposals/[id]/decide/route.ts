import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqProposalDecision } from "@/types/hq";

export const dynamic = "force-dynamic";

const ALLOWED_DECISIONS: HqProposalDecision[] = ["approved", "rejected", "deferred"];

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
    const decision = body?.decision as HqProposalDecision;

    if (!ALLOWED_DECISIONS.includes(decision)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Geçersiz karar. İzin verilenler: approved, rejected, deferred.",
        },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch(`/hq/proposals/${encodeURIComponent(id)}/decide`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/proposals/[id]/decide] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Öneri kararı iletilemedi." },
      { status: 502 },
    );
  }
}

