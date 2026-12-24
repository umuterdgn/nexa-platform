import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { connectMongoDB } from "@/lib/mongodb";
import { Subscription as MongoSubscription } from "@/models/Subscription";
import { Product as MongoProduct } from "@/models/Product";
import { getProductBySlug } from "@/lib/services/product-service";
import { getUserEntitlementSummary } from "@/lib/services/entitlement-service";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

const DEFAULT_SSO_MAP: Record<string, string> = {
  "nexa-erp": "https://nxerp.com.tr/auth/sso",
  "tam-vaktinde": "https://tamvaktinde.com.tr/auth/sso",
  "ai_token_5": "https://tamvaktinde.com.tr/auth/sso?module=ai_visual",
  "nexa-pos": "https://pos.nxa.com.tr/auth/sso",
  "nexa-commerce": "https://commerce.nxa.com.tr/auth/sso",
  "nexa-franchise": "https://franchise.nxa.com.tr/auth/sso",
};

function getSafeBaseUrl(reqUrl: URL): string {
  const configured = (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  ).trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/$/, "");
  }
  return reqUrl.origin;
}

/**
 * Dinamik Single Sign-On (SSO) Yönlendirme Uç Noktası
 * GET /sso?slug=tam-vaktinde (veya /sso?subId=...)
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const baseUrl = getSafeBaseUrl(url);

  try {
    const slugParam =
      url.searchParams.get("slug") || url.searchParams.get("productSlug");
    const subIdParam = url.searchParams.get("subId");

    // 1. Kullanıcı Giriş Kontrolü (Göreli callbackUrl ile güvenli redirect)
    const session = await getServerSession(authOptions);
    if (!session?.user?.email || !session.user.id) {
      const relativeCallback = `${url.pathname}${url.search}`;
      const loginUrl = new URL("/auth/login", baseUrl);
      loginUrl.searchParams.set("callbackUrl", relativeCallback);
      return NextResponse.redirect(loginUrl, {
        status: 302,
        headers: { "Cache-Control": "no-store" },
      });
    }

    // 2. E-Posta Doğrulama Kontrolü
    try {
      const pUser = await (prisma as any).user?.findUnique({
        where: { email: session.user.email.toLowerCase().trim() },
      });
      if (pUser && pUser.isVerified === false) {
        const verifyUrl = new URL("/auth/verify", baseUrl);
        verifyUrl.searchParams.set("email", session.user.email);
        verifyUrl.searchParams.set("error", "unverified");
        return NextResponse.redirect(verifyUrl, {
          status: 302,
          headers: { "Cache-Control": "no-store" },
        });
      }
    } catch {
      // Devam et
    }

    if (!slugParam && !subIdParam) {
      return NextResponse.redirect(
        new URL("/profil?error=eksik-parametre", baseUrl),
        { status: 302, headers: { "Cache-Control": "no-store" } },
      );
    }

    let targetSlug = (slugParam || "").trim();
    let planType = "Standart Plan";
    let targetSsoUrl = "";

    // 3. subId varsa Prisma / MongoDB üzerinden ürün ve lisans bilgisini çöz
    if (subIdParam && !targetSlug) {
      try {
        const pSub = await (prisma as any).subscription?.findUnique({
          where: { id: subIdParam },
          include: { product: true },
        });
        if (pSub?.product?.slug) {
          targetSlug = pSub.product.slug;
          planType = pSub.planType || "Pro Yıllık Plan";
          targetSsoUrl = pSub.product.ssoUrl || pSub.product.panelUrl || "";
        }
      } catch {
        // Devam et
      }

      if (!targetSlug) {
        try {
          await connectMongoDB();
          const _force = MongoProduct.modelName;
          const mSub = await MongoSubscription.findById(subIdParam).populate(
            "productId",
          );
          if (mSub && (mSub as any).productId) {
            const mProd = (mSub as any).productId;
            targetSlug = mProd.slug;
            planType = mSub.planType || "Pro Yıllık Plan";
            targetSsoUrl = mProd.ssoUrl || mProd.panelUrl || "";
          }
        } catch {
          // Devam et
        }
      }
    }

    // 4. Ürün ve SSO Hedef URL çözümlemesi
    const product = targetSlug ? await getProductBySlug(targetSlug) : null;

    if (!product && !targetSsoUrl && !DEFAULT_SSO_MAP[targetSlug]) {
      return NextResponse.redirect(
        new URL("/profil?error=urun-bulunamadi", baseUrl),
        { status: 302, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!targetSsoUrl) {
      targetSsoUrl =
        product?.ssoUrl ||
        (product as any)?.panelUrl ||
        DEFAULT_SSO_MAP[targetSlug] ||
        "";
    }

    // Hedef URL formatını doğrula (bozuk URL'de 500 atmak yerine güvenli yönlendir)
    let parsedTarget: URL;
    try {
      parsedTarget = new URL(targetSsoUrl, baseUrl);
      if (parsedTarget.protocol !== "https:" && parsedTarget.protocol !== "http:") {
        throw new Error("Geçersiz protokol");
      }
    } catch {
      return NextResponse.redirect(
        new URL("/profil?error=gecersiz-sso-url", baseUrl),
        { status: 302, headers: { "Cache-Control": "no-store" } },
      );
    }

    // 5. Merkezi Yetki (features & quotas) özeti
    const resolvedSlug = targetSlug || product?.slug || "";
    const entitlementSummary = resolvedSlug
      ? await getUserEntitlementSummary(
          session.user.id,
          session.user.email,
          resolvedSlug,
        )
      : null;

    // 6. Kriptografik JWT SSO Bileti (5 dk geçerli)
    const secretKey = process.env.SSO_SECRET_KEY;
    if (!secretKey) {
      console.error("[SSO] SSO_SECRET_KEY tanımlı değil!");
      return NextResponse.redirect(
        new URL("/profil?error=sso-yapilandirma-eksik", baseUrl),
        { status: 302, headers: { "Cache-Control": "no-store" } },
      );
    }

    const ssoPayload = {
      nexaUserId: session.user.id,
      email: session.user.email,
      name: session.user.name || session.user.email,
      productSlug: resolvedSlug,
      productTitle: product?.title || targetSlug,
      planType,
      planId: entitlementSummary?.planId || undefined,
      tenantId: entitlementSummary?.tenantId || undefined,
      features: entitlementSummary?.features || [],
      quotas: entitlementSummary?.quotas || {},
      role: session.user.role || "customer",
      timestamp: Date.now(),
      iss: baseUrl,
      aud: parsedTarget.origin,
      exp: Math.floor(Date.now() / 1000) + 60 * 5,
    };

    const ssoToken = jwt.sign(ssoPayload, secretKey);
    parsedTarget.searchParams.set("token", ssoToken);

    return NextResponse.redirect(parsedTarget.toString(), {
      status: 302,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
      },
    });
  } catch (error) {
    console.error("[SSO] Kritik Yönlendirme Hatası:", error);
    return NextResponse.redirect(
      new URL("/profil?error=sso-yonlendirme-hatasi", baseUrl),
      { status: 302, headers: { "Cache-Control": "no-store" } },
    );
  }
}
