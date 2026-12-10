import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { signEntitlementPayload } from "@/lib/services/entitlement-service";

export const dynamic = "force-dynamic";

/**
 * Admin Paneli "Test Sync Gönder" Uç Noktası
 * POST /api/admin/products/test-sync
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 403 });
    }

    const body = await req.json();
    const { webhookSyncUrl, webhookSecret, productSlug } = body;

    if (!webhookSyncUrl || !String(webhookSyncUrl).startsWith("http")) {
      return NextResponse.json(
        { error: "Geçerli bir https:// webhookSyncUrl adresi giriniz." },
        { status: 400 },
      );
    }

    const secret =
      String(webhookSecret || "").trim() ||
      process.env.WEBHOOK_SECRET ||
      "nexa-entitlement-secret";

    const testPayload = {
      event: "entitlements.test_sync",
      test: true,
      tenantId: "tenant_test_nexa_demo",
      productSlug: productSlug || "nexa-erp",
      planId: "plan-erp-pro",
      features: ["plan:pro", "module:3d_bim", "module:ble_isg"],
      quotas: {
        "quota:users": 30,
        "quota:storage_gb": 300,
      },
      status: "ACTIVE",
      timestamp: new Date().toISOString(),
    };

    const payloadStr = JSON.stringify(testPayload);
    const signature = signEntitlementPayload(payloadStr, secret);

    const startedAt = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(String(webhookSyncUrl), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-nexa-signature": signature,
          "x-nexa-event": "entitlements.test_sync",
        },
        body: payloadStr,
        signal: controller.signal,
      });
      clearTimeout(timer);

      const latencyMs = Date.now() - startedAt;
      const responsePreview = (await res.text().catch(() => "")).slice(0, 300);

      return NextResponse.json({
        success: res.ok,
        httpStatus: res.status,
        latencyMs,
        signaturePreview: `${signature.slice(0, 16)}...`,
        responsePreview,
        message: res.ok
          ? `Test Sync başarıyla iletildi (HTTP ${res.status}, ${latencyMs}ms).`
          : `Hedef sunucu hata döndü (HTTP ${res.status}).`,
      });
    } catch (fetchErr: any) {
      clearTimeout(timer);
      return NextResponse.json(
        {
          success: false,
          error: fetchErr?.message || "Hedef webhook adresine ulaşılamadı.",
        },
        { status: 502 },
      );
    }
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Test Sync hatası." },
      { status: 500 },
    );
  }
}

