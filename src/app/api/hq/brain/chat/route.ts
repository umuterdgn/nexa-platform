import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqBrainChatResponse } from "@/types/hq";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  let body: { message?: unknown; session_id?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON gövdesi." },
      { status: 400 },
    );
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json(
      { ok: false, error: "Mesaj boş olamaz." },
      { status: 400 },
    );
  }

  const sessionId =
    typeof body.session_id === "string" && body.session_id.trim()
      ? body.session_id.trim()
      : "default";

  try {
    const data = await hqVpsFetch<HqBrainChatResponse>("/hq/brain/chat", {
      method: "POST",
      body: JSON.stringify({ message, session_id: sessionId }),
    });
    return NextResponse.json(data);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Brain yanıt veremedi.";
    return NextResponse.json({ ok: false, error: errMsg }, { status: 502 });
  }
}
