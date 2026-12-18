import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: NextRequest,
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
      { ok: false, error: "Geçersiz hafıza kimliği." },
      { status: 400 },
    );
  }

  try {
    const data = await hqVpsFetch(
      `/hq/brain/memory/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Hafıza kaydı silinemedi.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
