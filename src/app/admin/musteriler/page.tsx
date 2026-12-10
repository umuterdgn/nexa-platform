import { connectMongoDB } from "@/lib/mongodb";
import User from "@/models/User";
import { Subscription } from "@/models/Subscription";
import { Product } from "@/models/Product";
import { CustomerClient } from "./CustomerClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Üyeler & Abonelik Yönetimi | Nexa Admin",
  description: "MongoDB veritabanındaki tüm kayıtlı kurumsal müşteriler ve aktif lisans süreleri.",
};

export default async function AdminCustomersPage() {
  let serializedCustomers: any[] = [];

  try {
    await connectMongoDB();
    const _forceProd = Product.modelName;

    const [customers, subscriptions] = await Promise.all([
      User.find({ role: { $ne: "admin" } }).sort({ createdAt: -1 }).lean(),
      Subscription.find({}).populate("productId").lean(),
    ]);

    const subsByUser = new Map<string, any[]>();
    for (const s of subscriptions as any[]) {
      const uid = String(s.userId);
      if (!subsByUser.has(uid)) subsByUser.set(uid, []);
      subsByUser.get(uid)!.push(s);
    }

    serializedCustomers = (customers as any[]).map((c) => {
      const uid = String(c._id);
      const userSubs = subsByUser.get(uid) || [];
      return {
        id: uid,
        name: c.name || c.email?.split("@")[0] || "Müşteri",
        email: c.email,
        companyName: c.companyName || null,
        phone: c.phone || null,
        createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
        subscriptions: userSubs.map((s) => ({
          id: String(s._id),
          status: s.status,
          startDate: s.startDate ? new Date(s.startDate).toISOString() : new Date().toISOString(),
          endDate: s.endDate ? new Date(s.endDate).toISOString() : new Date().toISOString(),
          product: s.productId
            ? {
                id: String(s.productId._id || s.productId),
                title: s.productId.title || "SaaS Ürünü",
                type: s.productId.pricingType || s.productId.type || "SUBSCRIPTION",
              }
            : null,
        })),
      };
    });
  } catch (err) {
    console.warn("[AdminCustomersPage] MongoDB müşteri sorgu uyarısı:", err);
  }

  return (
    <div className="p-8 lg:p-12 bg-slate-950 min-h-screen">
      <div className="mb-8">
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
          MongoDB &bull; Müşteri İlişkileri
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
          Üyeler & Abonelik Yönetimi
        </h1>
        <p className="mt-2 text-slate-400 text-sm">
          Veritabanındaki tüm kayıtlı müşterileri filtreleyin, aktif lisans sürelerini takip
          edin ve hesap hareketlerini yönetin.
        </p>
      </div>

      <CustomerClient initialCustomers={serializedCustomers} />
    </div>
  );
}
