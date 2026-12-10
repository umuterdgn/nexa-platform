import { NextRequest, NextResponse } from "next/server";
import { getTenantEntitlement } from "@/lib/services/entitlement-service";

export const dynamic = "force-dynamic";

/**
 * Hedef SaaS Uygulamaları İçin Merkezi Yetki Doğrulama Uç Noktası
 * GET /api/v1/entitlements?tenantId=...&productSlug=...
 *
 * Koruma: `x-api-key` veya `Authorization: Bearer <ENTITLEMENTS_API_KEY | WEBHOOK_SECRET>`
 */
export async function GET(req: NextRequest) {
  try {
    const apiKeyHeader =
      req.headers.get("x-api-key") ||
      req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
      "";

    const expectedKeys = [
      process.env.ENTITLEMENTS_API_KEY,
      process.env.WEBHOOK_SECRET,
      process.env.SSO_SECRET_KEY,
    ].filter(Boolean);

    if (expectedKeys.length > 0 && !expectedKeys.includes(apiKeyHeader)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz veya eksik API anahtarı (x-api-key)." },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId")?.trim();
    const productSlug = searchParams.get("productSlug")?.trim();

    if (!tenantId || !productSlug) {
      return NextResponse.json(
        {
          success: false,
          error: "tenantId ve productSlug sorgu parametreleri zorunludur.",
        },
        { status: 400 },
      );
    }

    const entitlement = await getTenantEntitlement(tenantId, productSlug);
    if (!entitlement) {
      return NextResponse.json(
        {
          success: false,
          error: "Bu tenant ve ürün için aktif yetki kaydı bulunamadı.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      entitlement,
    });
  } catch (err: any) {
    console.error("[GET /api/v1/entitlements] Hata:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Yetki sorgusu başarısız." },
      { status: 500 },
    );
  }
}

