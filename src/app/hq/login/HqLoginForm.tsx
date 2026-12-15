"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, Loader2, AlertCircle, ArrowRight } from "lucide-react";

export function HqLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/hq/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        setError(data.error || "Yönetici şifresi doğrulanamadı.");
        setLoading(false);
        return;
      }

      router.replace("/hq");
      router.refresh();
    } catch {
      setError("Sunucuyla bağlantı kurulamadı. Lütfen tekrar deneyin.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B132B] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[600px] bg-[#14B8A6]/10 blur-[140px]" />
      </div>

      <div className="relative w-full max-w-md border border-slate-800 bg-slate-950/90 p-8 shadow-2xl">
        <div className="flex items-center gap-3 pb-6 border-b border-slate-800">
          <div className="h-10 w-10 border border-[#14B8A6]/40 bg-[#14B8A6]/10 flex items-center justify-center text-[#14B8A6]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#14B8A6]">
              NEXA HOLDING &bull; YETKİLİ ERİŞİM
            </p>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Komuta Kokpiti Girişi
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="hq-password"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
            >
              Yönetici Şifresi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="hq-password"
                type="password"
                required
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full border border-slate-800 bg-[#0B132B] pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:border-[#14B8A6] focus:outline-none transition"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 bg-[#14B8A6] hover:bg-teal-400 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Doğrulanıyor...</span>
              </>
            ) : (
              <>
                <span>Kokpite Bağlan</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>HMAC-SHA256 Oturum</span>
          <span>12 Departman &bull; Canlı Proxy</span>
        </div>
      </div>
    </div>
  );
}

