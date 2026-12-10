import crypto from "crypto";
import { connectMongoDB } from "@/lib/mongodb";
import { Addon, type IAddonDocument } from "@/models/Addon";
import { Product } from "@/models/Product";
import { CheckoutOrder } from "@/models/CheckoutOrder";
import {
  TenantEntitlement,
  type IActiveAddonItem,
  type SyncStatus,
} from "@/models/TenantEntitlement";

export interface SerializedAddon {
  id: string;
  name: string;
  slug: string;
  description: string;
  featureKey: string;
  type: "MODULE" | "QUOTA" | "CREDIT" | "ONE_TIME_SERVICE";
  billingCycle: "RECURRING" | "ONE_TIME";
  monthlyPrice: number;
  annualMonthlyPrice: number;
  oneTimePrice: number;
  unitLabel: string;
  quotaDelta: number;
  productSlugs: string[];
  includedInPlanIds: string[];
  isActive: boolean;
  order: number;
}

export function serializeAddon(doc: any): SerializedAddon {
  return {
    id: String(doc._id),
    name: String(doc.name),
    slug: String(doc.slug),
    description: String(doc.description || ""),
    featureKey: String(doc.featureKey),
    type: doc.type || "MODULE",
    billingCycle: doc.billingCycle || "RECURRING",
    monthlyPrice: Number(doc.monthlyPrice ?? 0),
    annualMonthlyPrice: Number(doc.annualMonthlyPrice ?? doc.monthlyPrice ?? 0),
    oneTimePrice: Number(doc.oneTimePrice ?? 0),
    unitLabel: String(doc.unitLabel || "Modül"),
    quotaDelta: Number(doc.quotaDelta ?? 0),
    productSlugs: Array.isArray(doc.productSlugs) ? doc.productSlugs : ["*"],
    includedInPlanIds: Array.isArray(doc.includedInPlanIds) ? doc.includedInPlanIds : [],
    isActive: doc.isActive !== false,
    order: Number(doc.order ?? 0),
  };
}

/**
 * Belirli bir ürüne bağlı aktif ek özellikleri MongoDB `addons` koleksiyonundan getirir.
 */
export async function getAddonsForProduct(productSlug: string): Promise<SerializedAddon[]> {
  try {
    await connectMongoDB();
    const docs = await Addon.find({
      isActive: true,
      productSlugs: { $in: [productSlug.toLowerCase().trim(), "*"] },
    })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return docs.map(serializeAddon);
  } catch (err) {
    console.error("[EntitlementService] getAddonsForProduct hatası:", err);
    return [];
  }
}

/**
 * Tüm ek özellikleri (Admin paneli için) getirir.
 */
export async function getAllAddons(): Promise<SerializedAddon[]> {
  try {
    await connectMongoDB();
    const docs = await Addon.find({}).sort({ order: 1, createdAt: -1 }).lean();
    return docs.map(serializeAddon);
  } catch (err) {
    console.error("[EntitlementService] getAllAddons hatası:", err);
    return [];
  }
}

/**
 * HMAC-SHA256 imza üretir (x-nexa-signature).
 */
export function signEntitlementPayload(payloadJson: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadJson, "utf8").digest("hex");
}

/**
 * Plan temel kotaları + plan dahilindeki modüller + satın alınan ek özellikleri birleştirir.
 */
export function computeEntitlements(params: {
  plan?: { id?: string; tier?: string; maxUsers?: number; storageGb?: number } | null;
  activeAddons: IActiveAddonItem[];
  catalogAddons: SerializedAddon[];
}): { features: string[]; quotas: Record<string, number> } {
  const { plan, activeAddons, catalogAddons } = params;

  const featureSet = new Set<string>();
  const quotas: Record<string, number> = {
    "quota:users": Number(plan?.maxUsers ?? 5),
    "quota:storage_gb": Number(plan?.storageGb ?? 10),
  };

  if (plan?.tier) {
    featureSet.add(`plan:${plan.tier.toLowerCase()}`);
  }

  // 1. Seçilen planın ücretsiz dahil ettiği (includedInPlanIds) ek özellikleri ekle
  if (plan?.id) {
    for (const addon of catalogAddons) {
      if (addon.includedInPlanIds.includes(plan.id)) {
        if (addon.type === "MODULE" || addon.type === "ONE_TIME_SERVICE") {
          featureSet.add(addon.featureKey);
        } else if (addon.quotaDelta > 0) {
          quotas[addon.featureKey] = (quotas[addon.featureKey] || 0) + addon.quotaDelta;
        }
      }
    }
  }

  // 2. Satın alınan tüm activeAddons kalemlerini birleştir
  const addonById = new Map(catalogAddons.map((a) => [a.id, a]));
  const addonByKey = new Map(catalogAddons.map((a) => [a.featureKey, a]));

  for (const item of activeAddons) {
    const qty = Math.max(1, Number(item.quantity || 1));
    const def = addonById.get(item.addonId) || addonByKey.get(item.featureKey);

    if (!def) {
      featureSet.add(item.featureKey);
      continue;
    }

    if (def.type === "MODULE" || def.type === "ONE_TIME_SERVICE") {
      featureSet.add(def.featureKey);
    } else {
      // QUOTA veya CREDIT
      const delta = (def.quotaDelta > 0 ? def.quotaDelta : 1) * qty;
      quotas[def.featureKey] = (quotas[def.featureKey] || 0) + delta;
      featureSet.add(def.featureKey);
    }
  }

  return {
    features: Array.from(featureSet),
    quotas,
  };
}

/**
 * Hedef SaaS ürününün webhookSyncUrl adresine HMAC-SHA256 imzalı yetki senkronizasyonu gönderir.
 */
export async function syncEntitlementToTargetProduct(params: {
  entitlementId: string;
  webhookSyncUrl?: string | null;
  webhookSecret?: string | null;
  payload: Record<string, unknown>;
}): Promise<{ syncStatus: SyncStatus; httpStatus?: number; error?: string }> {
  const { entitlementId, webhookSyncUrl, webhookSecret, payload } = params;

  if (!webhookSyncUrl || !webhookSyncUrl.startsWith("http")) {
    await TenantEntitlement.findByIdAndUpdate(entitlementId, {
      $set: {
        syncStatus: "SKIPPED",
        syncError: "Ürün için webhookSyncUrl tanımlanmamış.",
      },
    });
    return { syncStatus: "SKIPPED" };
  }

  const secret = webhookSecret || process.env.WEBHOOK_SECRET || "nexa-entitlement-secret";
  const bodyStr = JSON.stringify(payload);
  const signature = signEntitlementPayload(bodyStr, secret);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(webhookSyncUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-nexa-signature": signature,
        "x-nexa-timestamp": new Date().toISOString(),
      },
      body: bodyStr,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      await TenantEntitlement.findByIdAndUpdate(entitlementId, {
        $set: {
          syncStatus: "SYNCED",
          lastSyncedAt: new Date(),
          syncError: null,
        },
      });
      return { syncStatus: "SYNCED", httpStatus: res.status };
    }

    const errText = await res.text().catch(() => "");
    const errMsg = `HTTP ${res.status}: ${errText.slice(0, 200)}`;
    await TenantEntitlement.findByIdAndUpdate(entitlementId, {
      $set: {
        syncStatus: "FAILED",
        lastSyncedAt: new Date(),
        syncError: errMsg,
      },
    });
    return { syncStatus: "FAILED", httpStatus: res.status, error: errMsg };
  } catch (err: any) {
    const errMsg = err?.message || "Webhook bağlantı hatası";
    await TenantEntitlement.findByIdAndUpdate(entitlementId, {
      $set: {
        syncStatus: "FAILED",
        lastSyncedAt: new Date(),
        syncError: errMsg,
      },
    });
    return { syncStatus: "FAILED", error: errMsg };
  }
}

/**
 * PayTR ödeme onay webhook'u sonrası çağrılır:
 * 1. MongoDB CheckoutOrder'ı SUCCESS yapar.
 * 2. Plan + tüm satın alınan add-on'ları birleştirip `tenant_entitlements` kaydını upsert eder.
 * 3. Ürünün `webhookSyncUrl` adresine HMAC-SHA256 imzalı POST gönderir.
 */
export async function provisionOrderEntitlements(orderNumber: string) {
  try {
    await connectMongoDB();
    const order: any = await CheckoutOrder.findOne({ orderNumber });
    if (!order) {
      return { provisioned: false, reason: "CheckoutOrder bulunamadı (eski akış)" };
    }

    order.status = "SUCCESS";
    await order.save();

    const product: any = await Product.findOne({ slug: order.productSlug }).lean();
    const catalogAddons = await getAddonsForProduct(order.productSlug);

    const existingEnt: any = await TenantEntitlement.findOne({
      tenantId: order.tenantId,
      productSlug: order.productSlug,
    });

    // Mevcut aktif eklentileri koruyup yeni satın alınanları üzerine ekle/birleştir
    const mergedMap = new Map<string, IActiveAddonItem>();
    if (existingEnt && Array.isArray(existingEnt.activeAddons)) {
      for (const a of existingEnt.activeAddons) {
        mergedMap.set(a.featureKey, {
          addonId: String(a.addonId),
          featureKey: String(a.featureKey),
          quantity: Number(a.quantity || 1),
        });
      }
    }

    for (const bought of order.selectedAddons || []) {
      const key = String(bought.featureKey);
      const qty = Math.max(1, Number(bought.quantity || 1));
      const prev = mergedMap.get(key);
      const catalogDef = catalogAddons.find((c) => c.featureKey === key || c.id === bought.addonId);

      if (prev && catalogDef && (catalogDef.type === "QUOTA" || catalogDef.type === "CREDIT")) {
        mergedMap.set(key, {
          addonId: String(bought.addonId || prev.addonId),
          featureKey: key,
          quantity: prev.quantity + qty,
        });
      } else {
        mergedMap.set(key, {
          addonId: String(bought.addonId || key),
          featureKey: key,
          quantity: qty,
        });
      }
    }

    const activeAddons = Array.from(mergedMap.values());
    const resolvedPlanId = order.isAddonOnly
      ? existingEnt?.planId || order.planId || "plan-default"
      : order.planId || existingEnt?.planId || "plan-default";

    const selectedPlan =
      (product?.plans || []).find((p: any) => p.id === resolvedPlanId || p.tier === order.planTier) ||
      product?.plans?.[0] ||
      null;

    const { features, quotas } = computeEntitlements({
      plan: selectedPlan,
      activeAddons,
      catalogAddons,
    });

    const durationDays =
      order.billingCycle === "YEARLY" ? 365 : order.billingCycle === "MONTHLY" ? 30 : 3650;
    const expiresAt = order.isAddonOnly && existingEnt?.expiresAt
      ? existingEnt.expiresAt
      : new Date(Date.now() + durationDays * 86_400_000);

    const savedEnt: any = await TenantEntitlement.findOneAndUpdate(
      { tenantId: order.tenantId, productSlug: order.productSlug },
      {
        $set: {
          userId: order.userId || order.customerEmail,
          tenantId: order.tenantId,
          productSlug: order.productSlug,
          planId: resolvedPlanId,
          activeAddons,
          features,
          quotas,
          status: "ACTIVE",
          expiresAt,
          syncStatus: "PENDING",
          lastOrderNumber: orderNumber,
        },
      },
      { new: true, upsert: true },
    );

    const syncResult = await syncEntitlementToTargetProduct({
      entitlementId: String(savedEnt._id),
      webhookSyncUrl: product?.webhookSyncUrl,
      webhookSecret: product?.webhookSecret,
      payload: {
        event: "entitlements.updated",
        orderNumber,
        tenantId: savedEnt.tenantId,
        userId: savedEnt.userId,
        productSlug: savedEnt.productSlug,
        planId: savedEnt.planId,
        features: savedEnt.features,
        quotas: savedEnt.quotas,
        activeAddons: savedEnt.activeAddons,
        status: savedEnt.status,
        expiresAt: savedEnt.expiresAt,
        timestamp: new Date().toISOString(),
      },
    });

    return {
      provisioned: true,
      entitlementId: String(savedEnt._id),
      features,
      quotas,
      syncStatus: syncResult.syncStatus,
    };
  } catch (err: any) {
    console.error("[EntitlementService] provisionOrderEntitlements hatası:", err);
    return { provisioned: false, error: err?.message };
  }
}

/**
 * Belirli bir tenant + ürün için güncel yetki kaydını getirir.
 */
export async function getTenantEntitlement(tenantId: string, productSlug: string) {
  await connectMongoDB();
  const doc: any = await TenantEntitlement.findOne({
    tenantId,
    productSlug: productSlug.toLowerCase().trim(),
  }).lean();

  if (!doc) return null;

  return {
    id: String(doc._id),
    userId: doc.userId,
    tenantId: doc.tenantId,
    productSlug: doc.productSlug,
    planId: doc.planId,
    activeAddons: doc.activeAddons || [],
    features: doc.features || [],
    quotas: doc.quotas || {},
    status: doc.status,
    expiresAt: doc.expiresAt ? new Date(doc.expiresAt).toISOString() : null,
    lastSyncedAt: doc.lastSyncedAt ? new Date(doc.lastSyncedAt).toISOString() : null,
    syncStatus: doc.syncStatus,
  };
}

/**
 * SSO oturum açılışı sırasında kullanıcıya ait güncel features ve quotas özetini çeker.
 */
export async function getUserEntitlementSummary(
  userId: string,
  email: string,
  productSlug: string,
): Promise<{ features: string[]; quotas: Record<string, number>; tenantId?: string; planId?: string } | null> {
  try {
    await connectMongoDB();
    const doc: any = await TenantEntitlement.findOne({
      productSlug: productSlug.toLowerCase().trim(),
      status: "ACTIVE",
      $or: [{ userId }, { userId: email.toLowerCase().trim() }],
    })
      .sort({ updatedAt: -1 })
      .lean();

    if (!doc) return null;

    return {
      tenantId: doc.tenantId,
      planId: doc.planId,
      features: Array.isArray(doc.features) ? doc.features : [],
      quotas: (doc.quotas as Record<string, number>) || {},
    };
  } catch (err) {
    console.warn("[EntitlementService] getUserEntitlementSummary uyarısı:", err);
    return null;
  }
}

