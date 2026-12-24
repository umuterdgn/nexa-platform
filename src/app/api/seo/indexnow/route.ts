import { NextRequest, NextResponse } from "next/server";
import { verifyHqSession } from "@/lib/hq-auth";
import { HATAY_LOCAL_SERVICES } from "@/lib/local-seo-hatay";

export const dynamic = "force-dynamic";

const DEFAULT_INDEXNOW_KEY = "nexa2026indexnowhatayiskenderun9f4a7c2e";
const HOST = "nxa.com.tr";

function buildDefaultUrls(): string[] {
  const base = `https://${HOST}`;
  return [
    `${base}/`,
    `${base}/hizmetler`,
    ...HATAY_LOCAL_SERVICES.map((s) => `${base}/hizmetler/${s.slug}`),
    `${base}/urunler`,
    `${base}/cozumler`,
    `${base}/bilgi-bankasi`,
    `${base}/teklif-al`,
    `${base}/randevu`,
    `${base}/llms.txt`,
    `${base}/llms-full.txt`,
  ];
}

/**
 * POST /api/seo/indexnow
 * Yeni yayınlanan veya güncellenen URL'leri IndexNow API'sine (Bing, Yandex, Seznam vb.) anlık bildirir.
 * HQ oturumu veya `x-indexnow-secret` başlığı (INDEXNOW_WEBHOOK_SECRET) ile korunur.
 */
export async function POST(req: NextRequest) {
  const isHq = await verifyHqSession();
  const secretHeader = req.headers.get("x-indexnow-secret") || "";
  const expectedSecret = process.env.INDEXNOW_WEBHOOK_SECRET || "";
  const isSecretValid = Boolean(expectedSecret && secretHeader === expectedSecret);

  if (!isHq && !isSecretValid) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  let customUrls: string[] = [];
  try {
    const body = (await req.json()) as { urls?: unknown };
    if (Array.isArray(body?.urls)) {
      customUrls = body.urls
        .filter((u): u is string => typeof u === "string" && u.startsWith(`https://${HOST}`))
        .slice(0, 100);
    }
  } catch {
    // body is optional
  }

  const urlList = customUrls.length > 0 ? customUrls : buildDefaultUrls();
  const key = process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY;
  const keyLocation = `https://${HOST}/${key}.txt`;

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation,
        urlList,
      }),
    });

    const text = await res.text().catch(() => "");
    return NextResponse.json({
      ok: res.ok,
      status: res.status,
      submittedCount: urlList.length,
      urlList,
      response: text || (res.ok ? "Accepted" : "Failed"),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "IndexNow isteği başarısız.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
