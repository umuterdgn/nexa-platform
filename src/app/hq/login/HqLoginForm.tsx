"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Shield, Loader2, AlertCircle, ArrowRight } from "lucide-react";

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
    <div className="min-h-screen bg-[#000000] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[380px] rounded-2xl border border-white/[0.08] bg-[#141417]/90 backdrop-blur-xl p-7 shadow-2xl">
        <div className="flex flex-col items-center text-center pb-6 border-b border-white/[0.08]">
          <div className="h-12 w-12 rounded-2xl bg-[#0A84FF]/15 border border-[#0A84FF]/25 flex items-center justify-center text-[#0A84FF] mb-3.5">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Nexa Holding HQ
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Komuta Kokpiti &bull; Yetkili Yönetici Girişi
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="hq-password"
              className="block text-xs font-medium text-zinc-400"
            >
              Yönetici Şifresi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="hq-password"
                type="password"
                required
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Şifrenizi girin"
                className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-[#0A84FF] focus:outline-none transition"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#FF453A]/30 bg-[#FF453A]/10 px-3.5 py-2.5 text-xs text-[#FF453A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 text-white font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-40 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Doğrulanıyor...</span>
              </>
            ) : (
              <>
                <span>Giriş Yap</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-zinc-500">
          12 Departman &bull; Uçtan Uca İmzalı Oturum
        </p>
      </div>
    </div>
  );
}
