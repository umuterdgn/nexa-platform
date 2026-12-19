import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqVideoReviseResponse } from "@/types/hq";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  let body: { render_id?: unknown; feedback?: unknown; project_name?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON gövdesi." },
      { status: 400 },
    );
  }

  const renderId =
    typeof body.render_id === "string" ? body.render_id.trim() : "";
  const feedback =
    typeof body.feedback === "string" ? body.feedback.trim() : "";
  const projectName =
    typeof body.project_name === "string" ? body.project_name.trim() : "";

  if (!renderId) {
    return NextResponse.json(
      { ok: false, error: "Revizyon için geçerli render_id gerekli." },
      { status: 400 },
    );
  }
  if (!feedback) {
    return NextResponse.json(
      { ok: false, error: "Revizyon geri bildirimi boş olamaz." },
      { status: 400 },
    );
  }

  try {
    const data = await hqVpsFetch<HqVideoReviseResponse>("/hq/videos/revise", {
      method: "POST",
      body: JSON.stringify({
        render_id: renderId,
        feedback,
        project_name: projectName,
      }),
    });
    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Video revizyonu başarısız oldu.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
