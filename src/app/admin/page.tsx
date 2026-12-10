import Link from "next/link";
import {
  Users,
  ShoppingBag,
  Inbox,
  TrendingUp,
  ExternalLink,
  Activity,
  Plus,
  Layers,
  CheckCircle2,
  Briefcase,
  FileText,
} from "lucide-react";
import { connectMongoDB } from "@/lib/mongodb";
import User from "@/models/User";
import { Product } from "@/models/Product";
import { Subscription } from "@/models/Subscription";
import { Portfolio } from "@/models/Portfolio";
import { CmsContent } from "@/models/CmsContent";
import { getAllCrmLeads } from "@/lib/services/crm-service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let totalCustomers = 0;
  let activeSubscriptions = 0;
  let totalProducts = 0;
  let totalPortfolios = 0;
  let totalCms = 0;
  let pendingLeads = 0;
  let wonSales = 0;
  let recentLeads: Awaited<ReturnType<typeof getAllCrmLeads>> = [];
  let featuredProducts: any[] = [];

  try {
    await connectMongoDB();
    const [
      customerCount,
      activeSubCount,
      prodCount,
      portfolioCount,
      cmsCount,
      allLeads,
      topProducts,
      salesAgg,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),
      Subscription.countDocuments({ status: "active" }),
      Product.countDocuments({ isActive: { $ne: false } }),
      Portfolio.countDocuments({ isPublished: true }),
      CmsContent.countDocuments({ isPublished: true }),
      getAllCrmLeads(),
      Product.find({ isActive: { $ne: false } })
        .sort({ sortOrder: 1, createdAt: -1 })
        .limit(4)
        .lean(),
      Subscription.aggregate([
        { $match: { status: "active" } },
        { $group: { _id: "$productId", count: { $sum: 1 } } },
      ]),
    ]);

    totalCustomers = customerCount;
    activeSubscriptions = activeSubCount;
    totalProducts = prodCount;
    totalPortfolios = portfolioCount;
    totalCms = cmsCount;
    pendingLeads = allLeads.filter((l) => l.status === "NEW").length;
    wonSales = allLeads.filter((l) => l.status === "CLOSED").length;
    recentLeads = allLeads.slice(0, 5);

    const salesMap = new Map<string, number>();
    for (const row of salesAgg) {
      if (row._id) salesMap.set(String(row._id), Number(row.count || 0));
    }

    featuredProducts = (topProducts as any[]).map((p) => ({
      id: String(p._id),
      slug: p.slug,
      title: p.title,
      category: p.category || "B2B SaaS",
      pricingType: p.pricingType || "SUBSCRIPTION",
      ssoUrl: p.ssoUrl || p.panelUrl || null,
      price: Number(p.plans?.[0]?.yearlyPrice ?? p.pricing?.monthly ?? p.price ?? 0),
      salesCount: salesMap.get(String(p._id)) ?? 0,
    }));
  } catch (err) {
    console.error("[AdminDashboardPage] MongoDB sorgusu başarısız:", err);
  }

  const ga4DashboardUrl =
    process.env.NEXT_PUBLIC_GA4_DASHBOARD_URL || "https://analytics.google.com/";

  return (
    <div className="p-8 lg:p-10 space-y-8 bg-slate-950 min-h-screen">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono font-bold text-cyan-400">
            <Activity className="h-3.5 w-3.5" />
            MONGODB SINGLE SOURCE OF TRUTH &bull; CANLI VERİ
          </span>
          <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-white">
            Nexa Executive Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Tüm metrikler doğrudan MongoDB koleksiyonlarından anlık olarak hesaplanır.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={ga4DashboardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
          >
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span>GA4 Canlı Trafik</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
          <Link
            href="/admin/urun-ekle"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Yeni Ürün Ekle</span>
          </Link>
        </div>
      </div>

      {/* KPI Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase">Toplam Müşteri</span>
            <Users className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-white">
            {totalCustomers}
          </div>
          <p className="mt-1 text-[11px] font-mono text-slate-500">
            MongoDB `users` koleksiyonu
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase">Aktif Lisans / Satış</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-emerald-400">
            {activeSubscriptions}
          </div>
          <p className="mt-1 text-[11px] font-mono text-slate-500">
            Gerçek aktif abonelikler
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase">Bekleyen Teklif / Lead</span>
            <Inbox className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-amber-400">
            {pendingLeads}
          </div>
          <p className="mt-1 text-[11px] font-mono text-slate-500">
            Kapanan Satış: {wonSales}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono uppercase">Katalog & İçerik</span>
            <ShoppingBag className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-white">
            {totalProducts}
          </div>
          <p className="mt-1 text-[11px] font-mono text-slate-500">
            {totalPortfolios} Vaka &bull; {totalCms} SEO/CMS
          </p>
        </div>
      </div>

      {/* Alt Grid: Son Gelen Talepler + Aktif Ürünler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Son Gelen Talepler */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Inbox className="h-4 w-4 text-cyan-400" />
              Son Gelen Teklif ve Lead&apos;ler
            </h2>
            <Link
              href="/admin/crm"
              className="text-xs font-mono text-cyan-400 hover:text-cyan-300"
            >
              Tümünü Gör &rarr;
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-xs text-slate-400">
                Henüz kayıt yok. Gelen teklifler ve CRM talepleri burada listelenecek.
              </p>
              <Link
                href="/admin/crm"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-700"
              >
                CRM Paneline Git
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/30"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {lead.name}
                    </div>
                    <div className="text-xs text-slate-400 font-mono truncate">
                      {lead.email} &bull; {lead.requestedProduct || lead.campaignType}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-300">
                    {lead.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Aktif Ürün Vitrini Özeti */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-400" />
              Aktif Vitrin Ürünleri
            </h2>
            <Link
              href="/admin/urunler"
              className="text-xs font-mono text-cyan-400 hover:text-cyan-300"
            >
              Kataloğu Yönet &rarr;
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-xs text-slate-400">
                Henüz aktif ürün bulunmuyor. Yeni ürün ekleyin veya katalog senkronizasyonunu çalıştırın.
              </p>
              <Link
                href="/admin/urun-ekle"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Yeni Ürün Ekle
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {featuredProducts.map((p) => (
                <div
                  key={p.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/30"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {p.title}
                    </div>
                    <div className="text-xs text-slate-400 font-mono truncate">
                      /urunler/{p.slug} &bull; {p.category}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-emerald-400">
                      {p.salesCount} Satış
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {p.pricingType === "QUOTE_BASED"
                        ? "Teklif Usulü"
                        : `${p.price.toLocaleString("tr-TR")} ₺`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hızlı Erişim Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/admin/portfoy"
          className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 hover:border-cyan-500/40 transition flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-cyan-400" />
            <div>
              <div className="text-sm font-bold text-white">Müşteri Portföyü & Vaka Çalışmaları</div>
              <div className="text-xs text-slate-400">{totalPortfolios} aktif gerçek müşteri projesi</div>
            </div>
          </div>
          <span className="text-xs font-mono text-cyan-400">Yönet &rarr;</span>
        </Link>

        <Link
          href="/admin/content"
          className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 hover:border-emerald-500/40 transition flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-emerald-400" />
            <div>
              <div className="text-sm font-bold text-white">İçerik, Çözümler & Bilgi Bankası (CMS)</div>
              <div className="text-xs text-slate-400">{totalCms} yayında SEO/GEO içeriği</div>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-400">Yönet &rarr;</span>
        </Link>
      </div>
    </div>
  );
}
