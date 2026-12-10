"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Sparkles, ArrowRight, Loader2, Layers } from "lucide-react";
import type { SerializedAddon } from "@/lib/services/entitlement-service";

export function AddonUpsellClient({
  product,
  addon,
  tenantId,
  defaultEmail,
  defaultName,
}: {
  product: { id: string; slug: string; title: string };
  addon: SerializedAddon;
  tenantId: string;
  defaultEmail: string;
  defaultName: string;
}) {
  const router = useRouter();
  const isQuantifiable = addon.type === "QUOTA" || addon.type === "CREDIT";
  const [billingCycle, setBillingCycle] = useState<"YEARLY" | "MONTHLY">("YEARLY");
  const [quantity, setQuantity] = useState(1);
  const [email, setEmail] = useState(defaultEmail);
  const [fullName, setFullName] = useState(defaultName);
  const [tenantInput, setTenantInput] = useState(tenantId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const unitPrice =
    addon.billingCycle === "ONE_TIME"
      ? addon.oneTimePrice
      : billingCycle === "YEARLY"
        ? addon.annualMonthlyPrice * 12
        : addon.monthlyPrice;

  const subtotal = Math.round(unitPrice * quantity * 100) / 100;
  const kdv = Math.round(subtotal * 0.2 * 100) / 100;
  const total = Math.round((subtotal + kdv) * 100) / 100;

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          billingCycle: addon.billingCycle === "ONE_TIME" ? "ONE_TIME" : billingCycle,
          isAddonOnly: true,
          tenantId: tenantInput || undefined,
          selectedAddonItems: [
            {
              addonId: addon.id,
              slug: addon.slug,
              featureKey: addon.featureKey,
              quantity,
            },
          ],
          customer: {
            email,
            fullName: fullName || email.split("@")[0],
            companyName: fullName || tenantInput || "Kurumsal Müşteri",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Ödeme başlatılamadı.");
        setLoading(false);
        return;
      }
      router.push(data.checkoutUrl);
    } catch (err: any) {
      setError(err?.message || "Bağlantı hatası.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-28 pb-20 px-4">
      <div className="max-w-xl mx-auto rounded-3xl border border-cyan-500/30 bg-slate-900/70 p-6 sm:p-10 shadow-2xl space-y-6">
        <div className="space-y-2 border-b border-slate-800 pb-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono font-bold text-cyan-400">
            <Sparkles className="w-3.5 h-3.5" />
            TEK TIK EK ÖZELLİK YÜKSELTME (UPSELL)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{addon.name}</h1>
          <p className="text-xs sm:text-sm text-slate-400">{addon.description}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
            <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
              Ürün: {product.title}
            </span>
            <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-cyan-300">
              {addon.featureKey}
            </span>
          </div>
        </div>

        <form onSubmit={handleBuy} className="space-y-4">
          {addon.billingCycle === "RECURRING" && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setBillingCycle("YEARLY")}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  billingCycle === "YEARLY"
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Yıllık (%20 İndirimli)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("MONTHLY")}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  billingCycle === "MONTHLY"
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Aylık
              </button>
            </div>
          )}

          {isQuantifiable && (
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
              <span className="text-xs font-mono text-slate-300">
                Adet ({addon.unitLabel})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="w-8 text-center font-mono font-bold text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-7 h-7 rounded-lg bg-cyan-500 text-slate-950 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Hesap E-Postası *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kurumsal@firma.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Tenant / Şirket ID
              </label>
              <input
                value={tenantInput}
                onChange={(e) => setTenantInput(e.target.value)}
                placeholder="tenant_firma_01"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-cyan-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Yetkili Ad Soyad / Firma
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ad Soyad"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-2 text-xs font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Ara Toplam</span>
              <span>{subtotal.toLocaleString("tr-TR")} ₺</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>KDV (%20)</span>
              <span>{kdv.toLocaleString("tr-TR")} ₺</span>
            </div>
            <div className="flex justify-between text-base font-black text-white pt-2 border-t border-slate-800">
              <span>Ödenecek Toplam</span>
              <span className="text-emerald-400">{total.toLocaleString("tr-TR")} ₺</span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>PayTR Güvenli Ödeme Hazırlanıyor...</span>
              </>
            ) : (
              <>
                <span>PayTR ile Anında Aktifleştir</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Ödeme onaylandığı saniye yetki hedef SaaS hesabınıza otomatik aktarılır.
          </p>
        </form>
      </div>
    </div>
  );
}

