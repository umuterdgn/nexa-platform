import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

const ALLOWED_DECISIONS = new Set(["approved", "rejected"]);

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
      { ok: false, error: "Geçersiz öneri kimliği." },
      { status: 400 },
    );
  }

  let body: { decision?: unknown; note?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON gövdesi." },
      { status: 400 },
    );
  }

  const decision = typeof body.decision === "string" ? body.decision.trim() : "";
  if (!ALLOWED_DECISIONS.has(decision)) {
    return NextResponse.json(
      { ok: false, error: "Karar 'approved' veya 'rejected' olmalıdır." },
      { status: 400 },
    );
  }

  const note = typeof body.note === "string" ? body.note.trim() : "";

  try {
    const data = await hqVpsFetch(
      `/hq/brain/proposals/${encodeURIComponent(id)}/decide`,
      {
        method: "POST",
        body: JSON.stringify({ decision, note }),
      },
    );
    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Öneri kararı işlenemedi.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
