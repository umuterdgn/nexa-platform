import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { connectMongoDB } from "@/lib/mongodb";
import { CheckoutOrder } from "@/models/CheckoutOrder";
import { getProductBySlug } from "@/lib/services/product-service";
import { getAddonsForProduct } from "@/lib/services/entitlement-service";
import {
  createPaytrToken,
  buildUserBasket,
  makePaytrMerchantOid,
  sanitizePaytrIp,
  getPaytrConfig,
} from "@/lib/paytr";
import type { CheckoutResponse } from "@/types/saas";

export const dynamic = "force-dynamic";

interface IncomingAddonSelection {
  addonId?: string;
  slug?: string;
  featureKey?: string;
  quantity?: number;
}

/**
 * B2B SaaS & Add-on Upsell Checkout API
 * POST /api/checkout
 *
 * Hem tam plan + ek özellik satın alımını hem de `/odeme?product=...&addon=...&tenantId=...`
 * üzerinden gelen yalnızca ek özellik (upsell) satın alımlarını sunucu tarafında doğrular,
 * MongoDB `checkout_orders` kaydını oluşturur ve PayTR 3D Secure token üretir.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const {
      productSlug,
      planTier,
      planId,
      billingCycle = "YEARLY",
      selectedAddonKeys = [],
      selectedAddonItems = [] as IncomingAddonSelection[],
      isAddonOnly = false,
      tenantId: incomingTenantId,
      customer,
    } = body;

    const emailTrimmed = String(customer?.email || session?.user?.email || "")
      .toLowerCase()
      .trim();
    const fullName = String(
      customer?.fullName || session?.user?.name || customer?.companyName || "Kurumsal Müşteri",
    ).trim();
    const companyName = String(customer?.companyName || fullName).trim();

    if (!productSlug || !emailTrimmed) {
      return NextResponse.json(
        {
          success: false,
          message: "Lütfen ürün ve e-posta bilgilerini eksiksiz doldurunuz.",
        },
        { status: 400 },
      );
    }

    if (!isAddonOnly && !planTier && !planId) {
      return NextResponse.json(
        {
          success: false,
          message: "Lütfen bir lisans paketi seçiniz.",
        },
        { status: 400 },
      );
    }

    // E-posta doğrulama kontrolü (mevcut akış korunur)
    try {
      const existingUser = await (prisma as any).user?.findUnique({
        where: { email: emailTrimmed },
      });
      if (existingUser && existingUser.isVerified === false) {
        return NextResponse.json(
          {
            success: false,
            unverified: true,
            email: emailTrimmed,
            message:
              "E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuza gönderilen aktivasyon kodunu onaylayın.",
          },
          { status: 403 },
        );
      }
    } catch {
      // Devam et
    }

    // Ürünü ve MongoDB'deki bağlı ek özellikleri getir
    const product = await getProductBySlug(productSlug);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "İlgili B2B SaaS ürünü vitrinde bulunamadı." },
        { status: 404 },
      );
    }

    const catalogAddons = await getAddonsForProduct(product.slug);

    const plan = !isAddonOnly
      ? product.plans.find((p) => (planId && p.id === planId) || p.tier === planTier) ||
        product.plans[0]
      : null;

    if (!isAddonOnly && !plan) {
      return NextResponse.json(
        { success: false, message: "Seçilen lisans paketi geçersiz." },
        { status: 400 },
      );
    }

    const isYearly = billingCycle === "YEARLY";

    // Seçilen ek özellikleri doğrula (hem yeni adetli format hem eski selectedAddonKeys desteklenir)
    const normalizedItems: IncomingAddonSelection[] =
      Array.isArray(selectedAddonItems) && selectedAddonItems.length > 0
        ? selectedAddonItems
        : (selectedAddonKeys as string[]).map((k) => ({
            slug: k,
            featureKey: k,
            quantity: 1,
          }));

    const resolvedAddons: {
      addonId: string;
      slug: string;
      name: string;
      featureKey: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    for (const reqItem of normalizedItems) {
      const match = catalogAddons.find(
        (a) =>
          (reqItem.addonId && a.id === reqItem.addonId) ||
          (reqItem.slug && a.slug === reqItem.slug) ||
          (reqItem.featureKey && a.featureKey === reqItem.featureKey),
      );
      if (!match) continue;

      // Seçilen planda ücretsiz dahilse ücretlendirme yapma
      if (plan && match.includedInPlanIds.includes(plan.id)) {
        continue;
      }

      const qty = Math.max(1, Number(reqItem.quantity || 1));
      let unitPrice = 0;
      if (match.billingCycle === "ONE_TIME") {
        unitPrice = match.oneTimePrice;
      } else {
        unitPrice = isYearly ? match.annualMonthlyPrice * 12 : match.monthlyPrice;
      }

      resolvedAddons.push({
        addonId: match.id,
        slug: match.slug,
        name: match.name,
        featureKey: match.featureKey,
        quantity: qty,
        unitPrice,
        totalPrice: Math.round(unitPrice * qty * 100) / 100,
      });
    }

    if (isAddonOnly && resolvedAddons.length === 0) {
      return NextResponse.json(
        { success: false, message: "Satın alınacak geçerli bir ek özellik bulunamadı." },
        { status: 400 },
      );
    }

    const planTotal = plan
      ? isYearly
        ? plan.yearlyPrice * 12
        : plan.monthlyPrice
      : 0;
    const addonsTotal = resolvedAddons.reduce((s, a) => s + a.totalPrice, 0);
    const subtotal = Math.round((planTotal + addonsTotal) * 100) / 100;
    const taxAmount = Math.round(subtotal * 0.2 * 100) / 100;
    const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;

    const orderNumber = makePaytrMerchantOid("NXAORD");

    const resolvedTenantId =
      String(incomingTenantId || "").trim() ||
      String(customer?.subdomainPrefix || "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "") ||
      `tenant_${emailTrimmed.split("@")[0].replace(/[^a-z0-9]/g, "")}`;

    // 1. MongoDB CheckoutOrder kaydı (Central Entitlement Provisioning kaynağı)
    try {
      await connectMongoDB();
      await CheckoutOrder.create({
        orderNumber,
        userId: session?.user?.id || emailTrimmed,
        tenantId: resolvedTenantId,
        customerEmail: emailTrimmed,
        customerName: fullName,
        customerPhone: customer?.phone || undefined,
        companyName,
        productSlug: product.slug,
        productTitle: product.title,
        planId: plan?.id || undefined,
        planTier: plan?.tier || undefined,
        billingCycle: isAddonOnly
          ? resolvedAddons.every((a) => {
              const def = catalogAddons.find((c) => c.id === a.addonId);
              return def?.billingCycle === "ONE_TIME";
            })
            ? "ONE_TIME"
            : isYearly
              ? "YEARLY"
              : "MONTHLY"
          : isYearly
            ? "YEARLY"
            : "MONTHLY",
        isAddonOnly: Boolean(isAddonOnly),
        selectedAddons: resolvedAddons,
        subtotal,
        taxAmount,
        totalAmount: grandTotal,
        currency: plan?.currency || "TRY",
        status: "PENDING",
      });
    } catch (mongoErr) {
      console.warn("[Checkout API] MongoDB CheckoutOrder kayıt uyarısı:", mongoErr);
    }

    // 2. Mevcut Prisma Order kaydı (geriye dönük uyumluluk)
    if (!isAddonOnly && plan) {
      try {
        await (prisma as any).order?.create({
          data: {
            orderNumber,
            customerEmail: emailTrimmed,
            customerName: fullName,
            customerPhone: customer?.phone,
            companyName,
            taxNumber: customer?.taxNumber,
            taxOffice: customer?.taxOffice,
            billingCycle,
            productId: product.id,
            planId: plan.id,
            selectedAddons: resolvedAddons.map((a) => ({
              key: a.featureKey,
              title: a.name,
              price: a.totalPrice,
            })),
            subtotal,
            taxAmount,
            totalAmount: grandTotal,
            currency: plan.currency || "TRY",
            status: "PENDING",
            tenantStatus: "IDLE",
            paymentProvider: "PAYTR",
          },
        });
      } catch {
        // Opsiyonel
      }
    }

    // 3. PayTR API İframe Token Üretimi
    const { merchantId, merchantKey, merchantSalt, testMode, isConfigured } =
      getPaytrConfig();

    const userIp = sanitizePaytrIp(req.headers);
    const paymentAmountKurus = Math.round(grandTotal * 100);

    const basketTitle = isAddonOnly
      ? `${product.title} Ek Özellik: ${resolvedAddons.map((a) => a.name).join(", ")}`
      : `${product.title} - ${plan?.name} (${billingCycle})`;

    const userBasket = buildUserBasket(basketTitle, grandTotal);

    let paytrToken = `paytr_token_mock_${orderNumber}_${Date.now()}`;
    let paytrError: string | undefined;

    if (isConfigured) {
      try {
        const noInstallment = "0";
        const maxInstallment = "0";
        const currency = "TL";

        const hashStr =
          merchantId +
          userIp +
          orderNumber +
          emailTrimmed +
          String(paymentAmountKurus) +
          userBasket +
          noInstallment +
          maxInstallment +
          currency +
          testMode;

        const tokenSignature = createPaytrToken(hashStr, merchantKey, merchantSalt);
        const baseUrl = (
          process.env.NEXTAUTH_URL ||
          process.env.NEXT_PUBLIC_APP_URL ||
          "https://nxa.com.tr"
        ).replace(/\/$/, "");

        const formBody = new URLSearchParams({
          merchant_id: merchantId,
          user_ip: userIp,
          merchant_oid: orderNumber,
          email: emailTrimmed,
          payment_amount: String(paymentAmountKurus),
          paytr_token: tokenSignature,
          user_basket: userBasket,
          debug_on: testMode,
          test_mode: testMode,
          no_installment: noInstallment,
          max_installment: maxInstallment,
          currency,
          user_name: fullName,
          user_address: companyName || "İskenderun, Hatay, Türkiye",
          user_phone: String(customer?.phone || "05555555555").replace(/\D/g, "") || "05555555555",
          merchant_ok_url: `${baseUrl}/profil?odeme=basarili&order=${orderNumber}`,
          merchant_fail_url: `${baseUrl}/checkout?order=${orderNumber}&odeme=basarisiz`,
          timeout_limit: "30",
          lang: "tr",
        });

        const paytrRes = await fetch("https://www.paytr.com/odeme/api/get-token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formBody.toString(),
        });
        const paytrJson = await paytrRes.json();
        if (paytrJson.status === "success" && paytrJson.token) {
          paytrToken = paytrJson.token;
        } else {
          paytrError = String(paytrJson.reason || "PayTR token reddedildi.");
          console.error("[Checkout API] PayTR get-token reddedildi:", paytrError);
        }
      } catch (paytrErr: any) {
        paytrError = paytrErr?.message || "PayTR sunucusuna ulaşılamadı.";
        console.error("[Checkout API] PayTR token hatası:", paytrErr);
      }
    } else {
      paytrError = "PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY veya PAYTR_MERCHANT_SALT .env içinde tanımlı değil.";
    }

    const checkoutUrl = `/checkout?order=${encodeURIComponent(orderNumber)}&token=${encodeURIComponent(
      paytrToken,
    )}&amount=${encodeURIComponent(String(grandTotal))}&product=${encodeURIComponent(product.slug)}${
      paytrError ? `&paytrError=${encodeURIComponent(paytrError)}` : ""
    }`;

    const response: CheckoutResponse = {
      success: true,
      orderNumber,
      paymentUrl: checkoutUrl,
      checkoutUrl,
      paymentToken: paytrToken,
      paytrToken,
      totalAmount: grandTotal,
      currency: plan?.currency || "TRY",
      message: "Siparişiniz oluşturuldu, PayTR güvenli ödeme ekranına yönlendiriliyorsunuz.",
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("[Checkout API] Hata:", error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Ödeme başlatılırken bir hata oluştu.",
      },
      { status: 500 },
    );
  }
}
