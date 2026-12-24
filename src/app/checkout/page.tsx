import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { connectMongoDB } from "@/lib/mongodb";
import { CheckoutOrder } from "@/models/CheckoutOrder";
import { getProductBySlug } from "@/lib/services/product-service";
import { makePaytrMerchantOid } from "@/lib/paytr";
import { PaytrCheckoutView } from "./PaytrCheckoutView";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Güvenli Ödeme & 3D Secure | Nexa Checkout",
  description:
    "PayTR 256-bit SSL şifreli güvenli ödeme sayfası. Lisans aktivasyonu ve anında SSO yetkilendirmesi.",
};

interface Props {
  searchParams: Promise<{
    order?: string;
    orderNumber?: string;
    product?: string;
    plan?: string;
    amount?: string;
    total?: string;
    token?: string;
    paytrError?: string;
    odeme?: string;
  }>;
}

export default async function CheckoutPage({ searchParams }: Props) {
  const {
    order,
    orderNumber,
    product: productSlug,
    plan: planTier,
    amount,
    total,
    token,
    paytrError,
    odeme,
  } = await searchParams;

  const lookupOrderNumber = (order || orderNumber || "").trim();

  let mongoOrder: any = null;
  let prismaOrder: any = null;

  // 1. Önce MongoDB CheckoutOrder koleksiyonundan siparişi getir (Single Source of Truth)
  if (lookupOrderNumber) {
    try {
      await connectMongoDB();
      mongoOrder = await CheckoutOrder.findOne({
        orderNumber: lookupOrderNumber,
      }).lean();
    } catch (err) {
      console.warn("[Checkout Page] MongoDB sipariş arama uyarısı:", err);
    }

    // 2. Geriye dönük uyumluluk için Prisma'dan da kontrol et
    if (!mongoOrder) {
      try {
        prismaOrder = await (prisma as any).order?.findUnique({
          where: { orderNumber: lookupOrderNumber },
          include: { product: true, plan: true },
        });
      } catch (err) {
        console.warn("[Checkout Page] Prisma sipariş arama uyarısı:", err);
      }
    }
  }

  const orderData = mongoOrder || prismaOrder;

  // 3. Ürün ve Plan Detaylarını Çözümle
  const slug =
    mongoOrder?.productSlug ||
    prismaOrder?.product?.slug ||
    productSlug ||
    "nexa-custom";

  const product = await getProductBySlug(slug);

  const fallbackProduct = product || {
    id: "prod-default",
    slug: "nexa-custom",
    title: "Nexa Custom: Kurumsal Özel SaaS & Mimari",
    description: "Kuruma özel yazılım ve IoT mimarisi.",
    ssoUrl: "https://nxa.com.tr/profil",
    plans: [
      {
        id: "plan-default",
        tier: "PRO",
        name: "Kurumsal Mimari (Pro)",
        monthlyPrice: 6990,
        yearlyPrice: 5590,
        currency: "TRY",
      },
    ],
  };

  const selectedTier =
    mongoOrder?.planTier || prismaOrder?.plan?.tier || planTier || "PRO";
  const activePlan =
    fallbackProduct.plans.find((p) => p.tier === selectedTier) ||
    fallbackProduct.plans[0];

  const effectiveOrderNumber =
    orderData?.orderNumber ||
    lookupOrderNumber ||
    makePaytrMerchantOid("NXAORD");

  const parsedQueryAmount = Number(amount || total || 0);
  const totalAmount = orderData?.totalAmount
    ? Number(orderData.totalAmount)
    : parsedQueryAmount > 0
      ? parsedQueryAmount
      : Math.round(activePlan.yearlyPrice * 12 * 1.2);

  const paytrToken =
    token || `paytr_token_mock_${effectiveOrderNumber}_${Date.now()}`;

  const ssoUrl =
    prismaOrder?.product?.ssoUrl ||
    fallbackProduct.ssoUrl ||
    `/sso?slug=${encodeURIComponent(slug)}`;

  const resolvedError =
    paytrError ||
    (odeme === "basarisiz"
      ? "Ödeme işlemi banka veya PayTR tarafından tamamlanamadı. Lütfen kart bilgilerinizi kontrol edip tekrar deneyin."
      : undefined);

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#060913] text-slate-900 dark:text-slate-100 pt-24 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-6xl">
        {/* Breadcrumb / Back Link */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/urunler/${slug}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Ürün Sayfasına Geri Dön</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-700 dark:text-cyan-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            PayTR 3D Secure Ödeme
          </span>
        </div>

        <PaytrCheckoutView
          orderNumber={effectiveOrderNumber}
          productSlug={slug}
          productTitle={
            mongoOrder?.productTitle ||
            prismaOrder?.product?.title ||
            fallbackProduct.title
          }
          planName={prismaOrder?.plan?.name || activePlan.name}
          billingCycle={orderData?.billingCycle || "YEARLY"}
          totalAmount={Math.round(totalAmount)}
          currency={orderData?.currency || "TRY"}
          customerName={orderData?.customerName || "Nexa Müşterisi"}
          customerEmail={orderData?.customerEmail || "yonetici@kurumunuz.com"}
          companyName={orderData?.companyName || "Kurumsal Firma"}
          initialStatus={orderData?.status || "PENDING"}
          paytrToken={paytrToken}
          paytrError={resolvedError}
          ssoUrl={ssoUrl}
          isUserVerified={true}
        />
      </div>
    </div>
  );
}
