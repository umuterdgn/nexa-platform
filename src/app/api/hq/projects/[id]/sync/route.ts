import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const data = await hqVpsFetch<{ ok: boolean; output?: string }>(
      `/hq/projects/${encodeURIComponent(id)}/sync`,
      { method: "POST" },
    );
    return NextResponse.json({ ok: true, output: data?.output || "", data });
  } catch (err: any) {
    console.error("[POST /api/hq/projects/[id]/sync] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Repo senkronizasyonu başarısız." },
      { status: 502 },
    );
  }
}
