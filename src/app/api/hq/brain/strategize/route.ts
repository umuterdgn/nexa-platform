import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqBrainChatResponse } from "@/types/hq";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  let focus = "";
  try {
    const body = (await req.json()) as { focus?: unknown };
    if (typeof body?.focus === "string") {
      focus = body.focus.trim();
    }
  } catch {
    // focus is optional
  }

  try {
    const data = await hqVpsFetch<HqBrainChatResponse>("/hq/brain/strategize", {
      method: "POST",
      body: JSON.stringify({ focus }),
    });
    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Baş Stratejist çalıştırılamadı.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
