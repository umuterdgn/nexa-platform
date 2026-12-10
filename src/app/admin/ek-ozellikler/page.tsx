import { getAllAddons } from "@/lib/services/entitlement-service";
import { getAllProducts } from "@/lib/services/product-service";
import { AddonsClient } from "./AddonsClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ek Özellikler & Modül Yönetimi (Add-ons) | Nexa Admin",
  description: "Ürünlere bağlanabilen ücretli modüller, kotalar, krediler ve üst plan dahil kurallarını yönetin.",
};

export default async function AdminAddonsPage() {
  const [addons, products] = await Promise.all([
    getAllAddons(),
    getAllProducts({ includeInactive: true }),
  ]);

  const productOptions = products.map((p) => ({
    slug: p.slug,
    title: p.title,
    plans: (p.plans || []).map((pl) => ({
      id: pl.id,
      name: pl.name,
      tier: pl.tier,
    })),
  }));

  return <AddonsClient initialAddons={addons} products={productOptions} />;
}

