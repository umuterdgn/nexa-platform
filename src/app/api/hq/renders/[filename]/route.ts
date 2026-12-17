import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

/**
 * Sunucu Tarafı Video Stream Proxy (Range Destekli 200 / 206)
 * GET /api/hq/renders/[filename]
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> },
) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  const baseUrl = (process.env.HQ_API_URL || "").replace(/\/+$/, "");
  const secret = process.env.HQ_API_SECRET || "";
  if (!baseUrl || !secret) {
    return NextResponse.json(
      { ok: false, error: "HQ API yapılandırması eksik." },
      { status: 500 },
    );
  }

  try {
    const { filename } = await params;
    const safeName = filename.replace(/[/\\]/g, "");
    const targetUrl = `${baseUrl}/hq/renders/${encodeURIComponent(safeName)}`;

    const upstreamHeaders: Record<string, string> = {
      Authorization: `Bearer ${secret}`,
    };
    const rangeHeader = req.headers.get("range");
    if (rangeHeader) {
      upstreamHeaders["Range"] = rangeHeader;
    }

    const upstream = await fetch(targetUrl, {
      method: "GET",
      headers: upstreamHeaders,
      cache: "no-store",
    });

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json(
        { ok: false, error: `Video akışı alınamadı (HTTP ${upstream.status}).` },
        { status: upstream.status },
      );
    }

    const resHeaders = new Headers();
    resHeaders.set(
      "Content-Type",
      upstream.headers.get("content-type") || "video/mp4",
    );
    resHeaders.set(
      "Accept-Ranges",
      upstream.headers.get("accept-ranges") || "bytes",
    );

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) resHeaders.set("Content-Length", contentLength);

    const contentRange = upstream.headers.get("content-range");
    if (contentRange) resHeaders.set("Content-Range", contentRange);

    resHeaders.set("Cache-Control", "private, max-age=3600");

    return new Response(upstream.body, {
      status: upstream.status,
      headers: resHeaders,
    });
  } catch (err: any) {
    console.error("[GET /api/hq/renders/[filename]] Stream hatası:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Video akışı sırasında hata oluştu." },
      { status: 502 },
    );
  }
}
