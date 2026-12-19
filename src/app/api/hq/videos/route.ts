import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqVideosResponse } from "@/types/hq";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  try {
    const data = await hqVpsFetch<Partial<HqVideosResponse>>("/hq/videos");
    return NextResponse.json({
      ok: data?.ok ?? true,
      videos: Array.isArray(data?.videos) ? data.videos : [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Video listesi alınamadı.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
