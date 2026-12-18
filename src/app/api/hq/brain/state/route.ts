import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqBrainStateResponse } from "@/types/hq";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  const sessionId = req.nextUrl.searchParams.get("session_id")?.trim() || "default";

  try {
    const data = await hqVpsFetch<Partial<HqBrainStateResponse>>(
      `/hq/brain/state?session_id=${encodeURIComponent(sessionId)}`,
    );
    return NextResponse.json({
      ok: data?.ok ?? true,
      conversations: Array.isArray(data?.conversations) ? data.conversations : [],
      proposals: Array.isArray(data?.proposals) ? data.proposals : [],
      memories: Array.isArray(data?.memories) ? data.memories : [],
      signals: Array.isArray(data?.signals) ? data.signals : [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Brain durumu alınamadı.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
