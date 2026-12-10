import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getProductBySlug } from "@/lib/services/product-service";
import { getAddonsForProduct } from "@/lib/services/entitlement-service";
import { AddonUpsellClient } from "./AddonUpsellClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hızlı Ek Özellik Yükseltme (Upsell) | Nexa",
  description: "Mevcut SaaS aboneliğinize tek tıkla ek modül, kullanıcı veya depolama kotası ekleyin.",
};

export default async function OdemeUpsellPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; addon?: string; tenantId?: string }>;
}) {
  const params = await searchParams;
  const productSlug = params.product?.trim() || "";
  const addonParam = params.addon?.trim() || "";
  const tenantId = params.tenantId?.trim() || "";

  if (!productSlug || !addonParam) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-white">Geçersiz Yükseltme Bağlantısı</h1>
          <p className="text-xs text-slate-400">
            Doğrudan ek özellik satın almak için geçerli bir ürün ve ek özellik parametresi gereklidir (Örn: /odeme?product=nexa-erp&amp;addon=module:3d_bim&amp;tenantId=...).
          </p>
          <Link
            href="/urunler"
            className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
          >
            Ürün Kataloğuna Dön
          </Link>
        </div>
      </div>
    );
  }

  const [session, product, addons] = await Promise.all([
    getServerSession(authOptions),
    getProductBySlug(productSlug),
    getAddonsForProduct(productSlug),
  ]);

  const matchedAddon = addons.find(
    (a) => a.featureKey === addonParam || a.slug === addonParam || a.id === addonParam,
  );

  if (!product || !matchedAddon) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-white">Ürün veya Ek Özellik Bulunamadı</h1>
          <p className="text-xs text-slate-400">
            Seçilen ürün ({productSlug}) veya ek özellik ({addonParam}) aktif katalogda bulunamadı.
          </p>
          <Link
            href="/urunler"
            className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
          >
            Ürünleri İncele
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AddonUpsellClient
      product={{ id: product.id, slug: product.slug, title: product.title }}
      addon={matchedAddon}
      tenantId={tenantId}
      defaultEmail={session?.user?.email || ""}
      defaultName={session?.user?.name || ""}
    />
  );
}

