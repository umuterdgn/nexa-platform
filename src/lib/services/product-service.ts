import { connectMongoDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Subscription } from "@/models/Subscription";
import type {
  SaaSProductDetail,
  SaaSPricingPlan,
  SaaSProductAddon,
  BillingCycle,
  PricingTier,
} from "@/types/saas";

function mapMongoProductToDetail(
  dbProduct: any,
  realSalesCount = 0,
): SaaSProductDetail & { salesCount: number } {
  const rawFeatures = Array.isArray(dbProduct.featureDetails) && dbProduct.featureDetails.length > 0
    ? dbProduct.featureDetails
    : (dbProduct.features || []).map((feat: string) => ({
        title: feat,
        description: `Kurumsal standartlarda optimize edilmiş ${feat} çözümü.`,
      }));

  const plans: SaaSPricingPlan[] =
    Array.isArray(dbProduct.plans) && dbProduct.plans.length > 0
      ? dbProduct.plans.map((plan: any): SaaSPricingPlan => ({
          id: String(plan.id || `${dbProduct.slug}-${plan.tier || "basic"}`),
          tier: (plan.tier as PricingTier) || "BASIC",
          name: plan.name || "Standart Plan",
          badge: plan.badge || undefined,
          description: plan.description || "",
          monthlyPrice: Number(plan.monthlyPrice ?? 0),
          yearlyPrice: Number(plan.yearlyPrice ?? plan.monthlyPrice ?? 0),
          currency: plan.currency || "TRY",
          isPopular: Boolean(plan.isPopular),
          features: Array.isArray(plan.features) ? plan.features : [],
          maxUsers: Number(plan.maxUsers ?? 5),
          storageGb: Number(plan.storageGb ?? 10),
        }))
      : [
          {
            id: `plan-${dbProduct.slug}-default`,
            tier: "BASIC",
            name: dbProduct.pricingType === "QUOTE_BASED" ? "Kurumsal Özel Teklif" : "Standart Lisans",
            description: dbProduct.tagline || dbProduct.description?.slice(0, 120) || "",
            monthlyPrice: Number(dbProduct.pricing?.monthly ?? dbProduct.pricing?.oneTime ?? dbProduct.price ?? 0),
            yearlyPrice: Number(dbProduct.pricing?.yearly ?? dbProduct.discountPrice ?? dbProduct.price ?? 0),
            currency: dbProduct.pricing?.currency || "TRY",
            isPopular: true,
            features: Array.isArray(dbProduct.features) ? dbProduct.features : [],
            maxUsers: Number(dbProduct.usageQuotas?.maxUsers ?? 10),
            storageGb: 50,
          },
        ];

  const addons: SaaSProductAddon[] = Array.isArray(dbProduct.addons)
    ? dbProduct.addons.map((addon: any): SaaSProductAddon => ({
        id: String(addon.id || addon.key),
        key: String(addon.key || addon.id),
        title: String(addon.title),
        description: String(addon.description || ""),
        monthlyPrice: Number(addon.monthlyPrice ?? 0),
        yearlyPrice: Number(addon.yearlyPrice ?? addon.monthlyPrice ?? 0),
        iconName: addon.iconName || undefined,
      }))
    : [];

  return {
    id: String(dbProduct._id),
    slug: String(dbProduct.slug),
    title: String(dbProduct.title),
    tagline: String(dbProduct.tagline || ""),
    description: String(dbProduct.description || ""),
    badge: dbProduct.badge || undefined,
    category: dbProduct.category || "İnşaat & ERP",
    pricingType: (dbProduct.pricingType as any) || "SUBSCRIPTION",
    seoTitle: dbProduct.seoTitle || undefined,
    seoDescription: dbProduct.seoDescription || undefined,
    isActive: dbProduct.isActive !== false,
    ssoUrl: dbProduct.ssoUrl || dbProduct.panelUrl || undefined,
    panelUrl: dbProduct.panelUrl || dbProduct.ssoUrl || undefined,
    provisioningApiUrl: dbProduct.provisioningApiUrl || undefined,
    webhookSyncUrl: dbProduct.webhookSyncUrl || undefined,
    webhookSecret: dbProduct.webhookSecret || undefined,
    heroMetrics:
      Array.isArray(dbProduct.heroMetrics) && dbProduct.heroMetrics.length > 0
        ? dbProduct.heroMetrics
        : [
            { value: "%40+", label: "Operasyonel Verimlilik" },
            { value: "99.99%", label: "Uptime Garantisi" },
            { value: "7/24", label: "Kesintisiz SLA Destek" },
          ],
    features: rawFeatures,
    plans,
    addons,
    salesCount: realSalesCount,
  };
}

async function getRealSalesCountMap(): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  try {
    const counts = await Subscription.aggregate([
      { $match: { status: "active" } },
      { $group: { _id: "$productId", count: { $sum: 1 } } },
    ]);
    for (const row of counts) {
      if (row._id) {
        map.set(String(row._id), Number(row.count || 0));
      }
    }
  } catch (err) {
    console.warn("[ProductService] Gerçek satış sayısı hesaplanamadı:", err);
  }
  return map;
}

/**
 * Verilen slug için ürünü doğrudan MongoDB'den dinamik olarak döner (Mock fallback yok).
 */
export async function getProductBySlug(slug: string): Promise<(SaaSProductDetail & { salesCount: number }) | null> {
  const normalizedSlug = slug.toLowerCase().trim();
  try {
    await connectMongoDB();
    const dbProduct = await Product.findOne({
      slug: normalizedSlug,
      isActive: { $ne: false },
    }).lean();

    if (!dbProduct) return null;

    const salesCount = await Subscription.countDocuments({
      productId: (dbProduct as any)._id,
      status: "active",
    });

    return mapMongoProductToDetail(dbProduct, salesCount);
  } catch (error) {
    console.error("[ProductService] getProductBySlug MongoDB hatası:", error);
    return null;
  }
}

/**
 * Sunucu tarafında sipariş tutarını doğrulamak için hesaplama fonksiyonu.
 */
export function calculateOrderTotals(params: {
  plan: SaaSPricingPlan;
  cycle: BillingCycle;
  selectedAddons: SaaSProductAddon[];
}) {
  const isYearly = params.cycle === "YEARLY";
  const planUnitPrice = isYearly ? params.plan.yearlyPrice * 12 : params.plan.monthlyPrice;

  const addonsTotal = params.selectedAddons.reduce((acc, addon) => {
    const addonPrice = isYearly ? addon.yearlyPrice * 12 : addon.monthlyPrice;
    return acc + addonPrice;
  }, 0);

  const subtotal = planUnitPrice + addonsTotal;
  const taxRate = 0.2; // %20 KDV
  const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
  const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;

  return {
    planUnitPrice,
    addonsTotal,
    subtotal,
    taxAmount,
    taxRate,
    grandTotal,
    currency: params.plan.currency,
  };
}

/**
 * MongoDB `products` koleksiyonundan tüm aktif ürünleri getirir (Single Source of Truth, mock yok).
 */
export async function getAllProducts(options?: {
  includeInactive?: boolean;
  category?: string;
}): Promise<(SaaSProductDetail & { salesCount: number })[]> {
  try {
    await connectMongoDB();
    const filter: Record<string, unknown> = {};
    if (!options?.includeInactive) {
      filter.isActive = { $ne: false };
    }
    if (options?.category && options.category !== "Tümü" && options.category !== "all") {
      filter.category = options.category;
    }

    const [dbProducts, salesMap] = await Promise.all([
      Product.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean(),
      getRealSalesCountMap(),
    ]);

    return dbProducts.map((p: any) =>
      mapMongoProductToDetail(p, salesMap.get(String(p._id)) ?? 0),
    );
  } catch (err) {
    console.error("[ProductService] getAllProducts MongoDB hatası:", err);
    return [];
  }
}

/**
 * Geriye dönük uyumluluk için async mağaza ürün listesi.
 */
export async function getStoreProducts(): Promise<(SaaSProductDetail & { salesCount: number })[]> {
  return getAllProducts();
}
