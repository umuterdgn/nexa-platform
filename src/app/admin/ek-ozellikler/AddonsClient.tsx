"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Puzzle,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  CheckCircle2,
  EyeOff,
  Sliders,
} from "lucide-react";
import type { SerializedAddon } from "@/lib/services/entitlement-service";

interface ProductOption {
  slug: string;
  title: string;
  plans: { id: string; name: string; tier: string }[];
}

const ADDON_TYPES = [
  { value: "MODULE", label: "Modül (Boolean Yetki)" },
  { value: "QUOTA", label: "Kota (Adetli Artış)" },
  { value: "CREDIT", label: "Kredi / Jeton" },
  { value: "ONE_TIME_SERVICE", label: "Tek Seferlik Hizmet" },
] as const;

export function AddonsClient({
  initialAddons,
  products,
}: {
  initialAddons: SerializedAddon[];
  products: ProductOption[];
}) {
  const router = useRouter();
  const [addons, setAddons] = useState<SerializedAddon[]>(initialAddons);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<SerializedAddon | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    featureKey: "",
    type: "MODULE" as SerializedAddon["type"],
    billingCycle: "RECURRING" as SerializedAddon["billingCycle"],
    monthlyPrice: "1500",
    annualMonthlyPrice: "1200",
    oneTimePrice: "0",
    unitLabel: "Modül",
    quotaDelta: "0",
    productSlugs: ["*"] as string[],
    includedInPlanIds: [] as string[],
    isActive: true,
    order: "1",
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      featureKey: "module:",
      type: "MODULE",
      billingCycle: "RECURRING",
      monthlyPrice: "1500",
      annualMonthlyPrice: "1200",
      oneTimePrice: "0",
      unitLabel: "Modül",
      quotaDelta: "0",
      productSlugs: ["*"],
      includedInPlanIds: [],
      isActive: true,
      order: String(addons.length + 1),
    });
    setIsModalOpen(true);
  };

  const openEdit = (item: SerializedAddon) => {
    setEditing(item);
    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description,
      featureKey: item.featureKey,
      type: item.type,
      billingCycle: item.billingCycle,
      monthlyPrice: String(item.monthlyPrice),
      annualMonthlyPrice: String(item.annualMonthlyPrice),
      oneTimePrice: String(item.oneTimePrice),
      unitLabel: item.unitLabel,
      quotaDelta: String(item.quotaDelta),
      productSlugs: item.productSlugs.length > 0 ? item.productSlugs : ["*"],
      includedInPlanIds: item.includedInPlanIds || [],
      isActive: item.isActive,
      order: String(item.order),
    });
    setIsModalOpen(true);
  };

  const toggleProductSlug = (slug: string) => {
    if (slug === "*") {
      setForm((prev) => ({ ...prev, productSlugs: ["*"] }));
      return;
    }
    setForm((prev) => {
      const cleaned = prev.productSlugs.filter((s) => s !== "*");
      const next = cleaned.includes(slug)
        ? cleaned.filter((s) => s !== slug)
        : [...cleaned, slug];
      return { ...prev, productSlugs: next.length > 0 ? next : ["*"] };
    });
  };

  const toggleIncludedPlan = (planId: string) => {
    setForm((prev) => ({
      ...prev,
      includedInPlanIds: prev.includedInPlanIds.includes(planId)
        ? prev.includedInPlanIds.filter((id) => id !== planId)
        : [...prev.includedInPlanIds, planId],
    }));
  };

  const availablePlans = products
    .filter(
      (p) =>
        form.productSlugs.includes("*") || form.productSlugs.includes(p.slug),
    )
    .flatMap((p) =>
      p.plans.map((pl) => ({
        id: pl.id,
        label: `${p.slug} → ${pl.name} (${pl.tier})`,
      })),
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/addons", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing?.id,
          ...form,
          monthlyPrice: Number(form.monthlyPrice || 0),
          annualMonthlyPrice: Number(form.annualMonthlyPrice || 0),
          oneTimePrice: Number(form.oneTimePrice || 0),
          quotaDelta: Number(form.quotaDelta || 0),
          order: Number(form.order || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Ek özellik kaydedilemedi.");
        return;
      }
      if (editing) {
        setAddons((prev) => prev.map((a) => (a.id === editing.id ? data.addon : a)));
      } else {
        setAddons((prev) => [...prev, data.addon]);
      }
      setIsModalOpen(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Bağlantı hatası.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" ek özelliğini silmek istediğinize emin misiniz?`)) return;
    const res = await fetch(`/api/admin/addons?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddons((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="p-8 lg:p-10 space-y-8 bg-slate-950 min-h-screen text-slate-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono font-bold text-cyan-400">
            <Puzzle className="w-3.5 h-3.5" />
            MERKEZİ YETKİ & ADD-ON YÖNETİMİ (MONGODB)
          </span>
          <h1 className="text-3xl font-black text-white tracking-tight mt-3">
            Ek Özellikler, Modüller & Kotalar
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ürünlere bağlanan ücretli modülleri, adetli kotaları ve üst planlarda ücretsiz dahil olma kurallarını yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Yeni Ek Özellik Ekle</span>
        </button>
      </div>

      {addons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-16 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-cyan-400 mb-4">
            <Sliders className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Henüz ek özellik tanımlanmadı</h3>
          <p className="mt-1 text-xs text-slate-400">
            Yeni bir ücretli modül, kullanıcı kotası veya kurulum hizmeti ekleyin.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>İlk Ek Özelliği Ekle</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-950/90 border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">Ek Özellik & Feature Key</th>
                  <th className="py-3.5 px-5">Tip / Birim</th>
                  <th className="py-3.5 px-5">Fiyatlandırma</th>
                  <th className="py-3.5 px-5">Bağlı Ürünler & Dahil Planlar</th>
                  <th className="py-3.5 px-5 text-right">Aksiyon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {addons.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-800/30">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{a.name}</span>
                        {a.isActive ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                        )}
                      </div>
                      <code className="text-[11px] font-mono text-cyan-400">
                        {a.featureKey}
                      </code>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{a.description}</p>
                    </td>
                    <td className="py-4 px-5 font-mono text-xs">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-200">
                        {a.type}
                      </span>
                      <div className="mt-1 text-slate-400">
                        {a.unitLabel} {a.quotaDelta > 0 ? `(+${a.quotaDelta})` : ""}
                      </div>
                    </td>
                    <td className="py-4 px-5 font-mono text-xs">
                      {a.billingCycle === "ONE_TIME" ? (
                        <span className="text-purple-300 font-bold">
                          {a.oneTimePrice.toLocaleString("tr-TR")} ₺ (Tek Seferlik)
                        </span>
                      ) : (
                        <div>
                          <div className="text-white font-bold">
                            {a.annualMonthlyPrice.toLocaleString("tr-TR")} ₺ / ay (Yıllık)
                          </div>
                          <div className="text-slate-500">
                            Aylık: {a.monthlyPrice.toLocaleString("tr-TR")} ₺
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-5 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {a.productSlugs.map((ps) => (
                          <span
                            key={ps}
                            className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 font-mono text-[10px] text-cyan-300"
                          >
                            {ps === "*" ? "Tüm Ürünler (*)" : ps}
                          </span>
                        ))}
                      </div>
                      {a.includedInPlanIds.length > 0 && (
                        <div className="mt-1.5 text-[10px] font-mono text-emerald-400">
                          Dahil: {a.includedInPlanIds.join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(a)}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 transition cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(a.id, a.name)}
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">
              {editing ? `Ek Özelliği Düzenle: ${editing.name}` : "Yeni Ek Özellik (Add-on)"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Özellik Adı *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Örn: 3D BIM Modülü"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Feature Key *</label>
                  <input
                    required
                    value={form.featureKey}
                    onChange={(e) => setForm({ ...form, featureKey: e.target.value })}
                    placeholder="module:3d_bim | quota:users"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm font-mono text-cyan-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Açıklama</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Tip</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    {ADDON_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Faturalandırma</label>
                  <select
                    value={form.billingCycle}
                    onChange={(e) => setForm({ ...form, billingCycle: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="RECURRING">Tekrarlayan (Aylık/Yıllık)</option>
                    <option value="ONE_TIME">Tek Seferlik</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Birim Etiketi</label>
                  <input
                    value={form.unitLabel}
                    onChange={(e) => setForm({ ...form, unitLabel: e.target.value })}
                    placeholder="+5 Kullanıcı / Modül"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Aylık Fiyat (₺)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={form.billingCycle === "ONE_TIME"}
                    value={form.monthlyPrice}
                    onChange={(e) => setForm({ ...form, monthlyPrice: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white disabled:opacity-40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Yıllık Aylık (₺)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={form.billingCycle === "ONE_TIME"}
                    value={form.annualMonthlyPrice}
                    onChange={(e) => setForm({ ...form, annualMonthlyPrice: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white disabled:opacity-40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Tek Seferlik (₺)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={form.billingCycle !== "ONE_TIME"}
                    value={form.oneTimePrice}
                    onChange={(e) => setForm({ ...form, oneTimePrice: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white disabled:opacity-40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Kota Artışı</label>
                  <input
                    type="number"
                    min={0}
                    value={form.quotaDelta}
                    onChange={(e) => setForm({ ...form, quotaDelta: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              {/* Çoklu Ürün Seçimi */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-mono text-slate-400">
                  Bağlı Ürünler (productSlugs)
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleProductSlug("*")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-mono border transition cursor-pointer ${
                      form.productSlugs.includes("*")
                        ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold"
                        : "bg-slate-950 text-slate-400 border-slate-700"
                    }`}
                  >
                    * Tüm Ürünler
                  </button>
                  {products.map((p) => {
                    const selected = form.productSlugs.includes(p.slug);
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => toggleProductSlug(p.slug)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-mono border transition cursor-pointer ${
                          selected
                            ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold"
                            : "bg-slate-950 text-slate-400 border-slate-800"
                        }`}
                      >
                        {p.slug}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Üst Planlarda Ücretsiz Dahil */}
              {availablePlans.length > 0 && (
                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-mono text-slate-400">
                    Zaten Ücretsiz Dahil Olduğu Üst Planlar (includedInPlanIds)
                  </label>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 rounded-xl bg-slate-950 border border-slate-800">
                    {availablePlans.map((pl) => {
                      const included = form.includedInPlanIds.includes(pl.id);
                      return (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => toggleIncludedPlan(pl.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-mono border transition cursor-pointer ${
                            included
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold"
                              : "bg-slate-900 text-slate-400 border-slate-800"
                          }`}
                        >
                          {included ? "✓ " : ""}
                          {pl.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <span>Vitrinde ve API&apos;de aktif</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? "Kaydediliyor..." : "Kaydet"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

