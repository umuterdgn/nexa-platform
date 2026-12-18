import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqProjectDetailResponse } from "@/types/hq";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const data = await hqVpsFetch<HqProjectDetailResponse>(
      `/hq/projects/${encodeURIComponent(id)}`,
    );
    return NextResponse.json(
      {
        ok: true,
        project: data?.project ?? null,
        recent_contents: Array.isArray(data?.recent_contents) ? data.recent_contents : [],
        recent_leads: Array.isArray(data?.recent_leads) ? data.recent_leads : [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err: any) {
    console.error("[GET /api/hq/projects/[id]] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Proje detayı alınamadı." },
      { status: 502 },
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));

    const allowedKeys = [
      "name",
      "category",
      "status",
      "priority_weight",
      "app_url",
      "github_repo",
      "accent_color",
      "asset_folder",
      "description",
      "target_audience",
      "brand_voice",
      "keywords",
      "target_markets",
    ];

    const payload: Record<string, unknown> = {};
    for (const k of allowedKeys) {
      if (body[k] !== undefined) {
        payload[k] = body[k];
      }
    }

    const data = await hqVpsFetch<{ ok: boolean; project: any }>(
      `/hq/projects/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );

    return NextResponse.json({ ok: true, project: data?.project ?? null });
  } catch (err: any) {
    console.error("[PATCH /api/hq/projects/[id]] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Proje güncellenemedi." },
      { status: 502 },
    );
  }
}
