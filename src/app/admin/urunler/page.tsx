import React from "react";
import Link from "next/link";
import { Plus, Layers, Sparkles } from "lucide-react";
import { getAllProducts } from "@/lib/services/product-service";
import { ProductListClient } from "./ProductListClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "B2B SaaS Ürün Yönetimi | Nexa Admin",
  description: "MongoDB products koleksiyonu ile tam senkronize SaaS ve özel yazılım kataloğu.",
};

export default async function AdminProductsPage() {
  const dbProducts = await getAllProducts({ includeInactive: false });

  const serializedProducts = dbProducts.map((p) => {
    const basicPlan = p.plans.find((pl) => pl.tier === "BASIC") || p.plans[0];
    return {
      id: p.id,
      _id: p.id,
      slug: p.slug,
      title: p.title,
      tagline: p.tagline || "",
      description: p.description,
      badge: p.badge || "",
      category: p.category || "İnşaat & ERP",
      pricingType: p.pricingType || "SUBSCRIPTION",
      seoTitle: p.seoTitle || "",
      seoDescription: p.seoDescription || "",
      isActive: p.isActive,
      ssoUrl: p.ssoUrl || "",
      panelUrl: p.panelUrl || p.ssoUrl || "",
      webhookSyncUrl: (p as any).webhookSyncUrl || "",
      webhookSecret: (p as any).webhookSecret || "",
      features: (p.features || []).map((f) => (typeof f === "string" ? f : f.title)),
      plans: p.plans || [],
      price: basicPlan ? Number(basicPlan.monthlyPrice) : 0,
      discountPrice: basicPlan ? Number(basicPlan.yearlyPrice) : 0,
      salesCount: p.salesCount ?? 0,
    };
  });

  return (
    <div className="p-8 lg:p-10 space-y-8 bg-slate-950 min-h-screen text-slate-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono font-bold text-cyan-400">
            <Layers className="w-3.5 h-3.5" />
            MONGODB SINGLE SOURCE OF TRUTH &bull; CANLI KATALOG
          </span>
          <h1 className="text-3xl font-black text-white tracking-tight mt-3">
            Ürün Kataloğu & Paket Yönetimi
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Vitrin (/urunler) ve admin paneli aynı MongoDB koleksiyonunu okur. Değişiklikler anında yansır.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/urunler"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Canlı Vitrini Gör</span>
          </Link>
          <Link
            href="/admin/urun-ekle"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Yeni Ürün / SSO Ekle</span>
          </Link>
        </div>
      </div>

      <ProductListClient initialProducts={serializedProducts} />
    </div>
  );
}
