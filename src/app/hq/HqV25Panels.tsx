"use client";

import { useState } from "react";
import {
  Workflow,
  Plus,
  X,
  Loader2,
  Wallet,
  CreditCard,
  Share2,
  Film,
  Globe,
  Rocket,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileJson,
  Sparkles,
} from "lucide-react";
import type {
  HqAutomationsData,
  HqAutomationWorkflow,
  HqFinanceMediaData,
} from "@/types/hq";

function formatTry(val?: number | null): string {
  const num = Number(val ?? 0);
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(num);
}

function formatDateTr(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ============================================================================
   1. OTOMASYONLAR (n8n) GÖRÜNÜMÜ
   ============================================================================ */
export function HqAutomationsView({
  automations,
  onToggleWorkflow,
  onDraftCreated,
  notify,
}: {
  automations: HqAutomationsData;
  onToggleWorkflow: (wf: HqAutomationWorkflow, nextActive: boolean) => Promise<void>;
  onDraftCreated: () => void;
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [creating, setCreating] = useState(false);
  const [togglingIds, setTogglingIds] = useState<Record<string, boolean>>({});

  const handleToggle = async (wf: HqAutomationWorkflow) => {
    const key = String(wf.id);
    if (togglingIds[key]) return;
    setTogglingIds((p) => ({ ...p, [key]: true }));
    try {
      await onToggleWorkflow(wf, !wf.active);
    } finally {
      setTogglingIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/hq/automations/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), goal: goal.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Taslak oluşturulamadı.");
      }

      const d = json.data || {};
      const nodes = d.node_count ?? d.nodes_count ?? d.nodes?.length ?? "—";
      const pushed = Boolean(d.uploaded_to_n8n || d.n8n_id || d.pushed_to_n8n);
      notify(
        "ok",
        `Otomasyon tasarlandı (${nodes} düğüm) — ${
          pushed ? "n8n'e başarıyla yüklendi." : "Taslak klasörüne kaydedildi."
        }`,
      );
      setName("");
      setGoal("");
      setModalOpen(false);
      onDraftCreated();
    } catch (err: any) {
      notify("err", err?.message || "Otomasyon taslağı oluşturulamadı.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bağlantı Durumu + Yeni Tasarım Butonu */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                automations.n8n_connected
                  ? "border-[#30D158]/30 bg-[#30D158]/15 text-[#30D158]"
                  : "border-[#FF9F0A]/30 bg-[#FF9F0A]/15 text-[#FF9F0A]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  automations.n8n_connected ? "bg-[#30D158]" : "bg-[#FF9F0A]"
                }`}
              />
              {automations.n8n_connected ? "n8n Bağlı" : "API Anahtarı Bekleniyor"}
            </span>
            <span className="text-xs text-zinc-500 tabular-nums">
              {automations.workflows.length} canlı akış &bull; {automations.drafts.length} taslak
            </span>
          </div>
          {automations.n8n_note && (
            <p className="text-xs text-zinc-400">{automations.n8n_note}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2.5 text-xs font-medium text-white transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Otomasyon Tasarla</span>
        </button>
      </div>

      {/* Canlı n8n Akışları Tablosu */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Workflow className="w-4 h-4 text-[#0A84FF]" />
            Canlı n8n Akışları
          </h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {automations.workflows.length} akış
          </span>
        </div>

        {automations.workflows.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-500">
            Henüz bağlı n8n iş akışı bulunmuyor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#141417] text-zinc-400">
                <tr>
                  <th className="py-3.5 px-5 font-medium">Akış Adı</th>
                  <th className="py-3.5 px-5 font-medium">Düğüm Sayısı</th>
                  <th className="py-3.5 px-5 font-medium">Son Güncelleme</th>
                  <th className="py-3.5 px-5 font-medium text-right">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {automations.workflows.map((wf) => {
                  const busy = Boolean(togglingIds[String(wf.id)]);
                  return (
                    <tr key={String(wf.id)} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-5 font-medium text-white">{wf.name}</td>
                      <td className="py-3.5 px-5 text-zinc-300 tabular-nums">
                        {wf.nodes_count} düğüm
                      </td>
                      <td className="py-3.5 px-5 text-zinc-500 tabular-nums">
                        {formatDateTr(wf.updated_at)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggle(wf)}
                          aria-label={`${wf.name} durumunu değiştir`}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                            wf.active ? "bg-[#30D158]" : "bg-zinc-700"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              wf.active ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Otonom Üretilen Taslaklar (_n8n_drafts) */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <FileJson className="w-4 h-4 text-[#0A84FF]" />
            Otonom Üretilen Taslaklar (_n8n_drafts)
          </h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {automations.drafts.length} taslak
          </span>
        </div>

        {automations.drafts.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            Henüz üretilmiş otomasyon taslağı bulunmuyor.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {automations.drafts.map((dr) => (
              <div
                key={dr.filename}
                className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium text-white truncate">{dr.name}</h3>
                  <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-[11px] tabular-nums shrink-0">
                    {dr.node_count} düğüm
                  </span>
                </div>
                <div className="text-[11px] font-mono text-zinc-500 truncate">
                  {dr.filename}
                </div>
                <div className="text-[11px] text-zinc-500 tabular-nums pt-1 border-t border-white/[0.06]">
                  {formatDateTr(dr.updated_at)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Yeni Otomasyon Tasarla Modalı */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#141417] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-semibold text-white">Yeni Otomasyon Tasarla</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDraft} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Otomasyon Adı
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn: Yeni Lead -> WhatsApp + Slack + CRM Akışı"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Hedef ve İş Akışı Açıklaması
                </label>
                <textarea
                  required
                  rows={4}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Tetikleyici, koşullar, harici API adımları ve beklenen çıktıyı net şekilde yazın..."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/[0.08] px-4 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
                >
                  {creating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{creating ? "Tasarlanıyor..." : "Taslağı Üret"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. FİNANS & MEDYA GÖRÜNÜMÜ
   ============================================================================ */
export function HqFinanceMediaView({ data }: { data: HqFinanceMediaData }) {
  return (
    <div className="space-y-6">
      {/* Gelir / Gider Defteri */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#0A84FF]" />
            Gelir &amp; Gider Defteri (Ledger)
          </h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {data.ledger.length} hareket
          </span>
        </div>

        {data.ledger.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-500">
            Henüz finansal defter hareketi bulunmuyor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#141417] text-zinc-400">
                <tr>
                  <th className="py-3 px-5 font-medium">Tür</th>
                  <th className="py-3 px-5 font-medium">Proje / Kategori</th>
                  <th className="py-3 px-5 font-medium">Açıklama</th>
                  <th className="py-3 px-5 font-medium text-right">Tutar</th>
                  <th className="py-3 px-5 font-medium text-right">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data.ledger.map((row, idx) => {
                  const kind = String(row.type || row.direction || "").toLowerCase();
                  const isIncome = kind === "income" || kind === "gelir" || kind === "credit";
                  return (
                    <tr key={String(row.id ?? idx)} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            isIncome
                              ? "bg-[#30D158]/15 text-[#30D158]"
                              : "bg-[#FF453A]/15 text-[#FF453A]"
                          }`}
                        >
                          {isIncome ? "Gelir" : "Gider"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-zinc-200">
                        {row.project_name || row.category || "—"}
                      </td>
                      <td className="py-3.5 px-5 text-zinc-400 max-w-md truncate">
                        {row.description || "—"}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right font-medium tabular-nums ${
                          isIncome ? "text-[#30D158]" : "text-[#FF453A]"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatTry(Math.abs(Number(row.amount || 0)))}
                      </td>
                      <td className="py-3.5 px-5 text-right text-zinc-500 tabular-nums">
                        {formatDateTr(row.date || row.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Aktif Müşteri Abonelikleri + Bağlı Sosyal Hesaplar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#0A84FF]" />
              Aktif Müşteri Abonelikleri
            </h2>
            <span className="text-xs text-zinc-500 tabular-nums">
              {data.subscriptions.length}
            </span>
          </div>

          {data.subscriptions.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Henüz abonelik kaydı yok.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {data.subscriptions.map((sub, idx) => (
                <div
                  key={String(sub.id ?? idx)}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {sub.client_name || sub.company_name || "Müşteri"}
                    </div>
                    <div className="text-xs text-zinc-500 truncate">
                      {sub.project_name || "Nexa"} &bull; {sub.plan_name || "Standart"}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold text-[#30D158] tabular-nums">
                      {formatTry(sub.mrr ?? sub.amount ?? 0)}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {sub.status || "active"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#0A84FF]" />
              Bağlı Sosyal Medya Hesapları
            </h2>
            <span className="text-xs text-zinc-500 tabular-nums">
              {data.social_accounts.length}
            </span>
          </div>

          {data.social_accounts.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Bağlı sosyal medya hesabı bulunmuyor.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {data.social_accounts.map((acc, idx) => (
                <div
                  key={String(acc.id ?? idx)}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {acc.account_name || acc.handle || "Hesap"}
                    </div>
                    <div className="text-xs text-zinc-500">
                      {acc.platform || "Platform"} &bull; {acc.project_name || "Holding"}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#30D158]/15 text-[#30D158] px-2.5 py-0.5 text-[11px] font-medium shrink-0">
                    {acc.status || "Bağlı"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FFmpeg Dinamik Video Render'ları */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Film className="w-4 h-4 text-[#0A84FF]" />
            FFmpeg Dinamik Video Render&apos;ları
          </h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {data.renders.length} video
          </span>
        </div>

        {data.renders.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            Henüz üretilmiş video render kaydı bulunmuyor.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {data.renders.map((r) => (
              <div
                key={r.filename}
                className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2"
              >
                <div className="text-sm font-medium text-white truncate font-mono">
                  {r.filename}
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-400 tabular-nums">
                  <span>{Number(r.size_kb || 0).toLocaleString("tr-TR")} KB</span>
                  <span className="text-zinc-500">{formatDateTr(r.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   3. GENEL BAKIŞ — CANLI GÖRSEL QA & SIFIRDAN ÜRÜN FABRİKASI
   ============================================================================ */
export function HqQuickCommandExtras({
  notify,
  onScaffoldCreated,
}: {
  notify: (type: "ok" | "err", text: string) => void;
  onScaffoldCreated: () => void;
}) {
  const [subMode, setSubMode] = useState<"qa" | "scaffold">("qa");

  // Canlı Görsel QA
  const [qaUrl, setQaUrl] = useState("https://nxa.com.tr");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaResult, setQaResult] = useState<any | null>(null);

  // Sıfırdan Ürün / Mobil Fabrikası
  const [title, setTitle] = useState("");
  const [repoName, setRepoName] = useState("");
  const [appType, setAppType] = useState("corporate_web");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [scaffolding, setScaffolding] = useState(false);
  const [scaffoldResult, setScaffoldResult] = useState<any | null>(null);

  const runQa = async (e: React.FormEvent) => {
    e.preventDefault();
    setQaLoading(true);
    setQaResult(null);
    try {
      const res = await fetch("/api/hq/qa-browser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: qaUrl.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Görsel QA başarısız.");
      }
      setQaResult(json.data || {});
      notify("ok", "Canlı görsel QA taraması tamamlandı.");
    } catch (err: any) {
      notify("err", err?.message || "Görsel QA çalıştırılamadı.");
    } finally {
      setQaLoading(false);
    }
  };

  const runScaffold = async (e: React.FormEvent) => {
    e.preventDefault();
    setScaffolding(true);
    setScaffoldResult(null);
    try {
      const res = await fetch("/api/hq/scaffold", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          repo_name: repoName.trim(),
          app_type: appType,
          description: description.trim(),
          is_private: isPrivate,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Ürün fabrikası başlatılamadı.");
      }
      setScaffoldResult(json.data || {});
      notify("ok", "Yeni ürün reposu başarıyla oluşturuldu.");
      setTitle("");
      setRepoName("");
      setDescription("");
      onScaffoldCreated();
    } catch (err: any) {
      notify("err", err?.message || "Scaffold işlemi başarısız.");
    } finally {
      setScaffolding(false);
    }
  };

  const qaScore = qaResult ? Number(qaResult.score ?? qaResult.qa_score ?? 0) : null;
  const consoleErrorsCount = Array.isArray(qaResult?.console_errors)
    ? qaResult.console_errors.length
    : Number(qaResult?.console_errors_count ?? qaResult?.console_errors ?? 0);

  return (
    <div className="pt-5 border-t border-white/[0.08] space-y-4">
      <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0A0A0C] p-1">
        <button
          type="button"
          onClick={() => setSubMode("qa")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
            subMode === "qa" ? "bg-[#0A84FF] text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Canlı Görsel QA</span>
        </button>
        <button
          type="button"
          onClick={() => setSubMode("scaffold")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
            subMode === "scaffold"
              ? "bg-[#0A84FF] text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <Rocket className="w-3.5 h-3.5" />
          <span>Sıfırdan Ürün / Mobil Fabrikası</span>
        </button>
      </div>

      {subMode === "qa" ? (
        <div className="space-y-4">
          <form onSubmit={runQa} className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              required
              value={qaUrl}
              onChange={(e) => setQaUrl(e.target.value)}
              placeholder="https://nxa.com.tr"
              className="flex-1 rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={qaLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2.5 text-xs font-medium text-white disabled:opacity-40 cursor-pointer shrink-0"
            >
              {qaLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              <span>{qaLoading ? "Taranıyor..." : "Görsel QA Başlat"}</span>
            </button>
          </form>

          {qaResult && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0C] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-zinc-500 block">QA Skoru</span>
                <span
                  className={`text-xl font-semibold tabular-nums ${
                    (qaScore ?? 0) >= 85
                      ? "text-[#30D158]"
                      : (qaScore ?? 0) >= 60
                        ? "text-[#FF9F0A]"
                        : "text-[#FF453A]"
                  }`}
                >
                  {qaScore ?? "—"} / 100
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Masaüstü Taşma</span>
                <span className="text-sm font-medium text-white">
                  {qaResult.desktop_overflow || qaResult.desktop_horizontal_overflow
                    ? "Taşma Var"
                    : "Temiz ✓"}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Mobil Taşma</span>
                <span className="text-sm font-medium text-white">
                  {qaResult.mobile_overflow || qaResult.mobile_horizontal_overflow
                    ? "Taşma Var"
                    : "Temiz ✓"}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Konsol Hatası</span>
                <span
                  className={`text-sm font-medium tabular-nums ${
                    consoleErrorsCount > 0 ? "text-[#FF453A]" : "text-[#30D158]"
                  }`}
                >
                  {consoleErrorsCount} hata
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={runScaffold} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Proje Adı (Örn: Nexa Fleet)"
                className="rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
              />
              <input
                required
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                placeholder="Repo Slug (Örn: nexa-fleet)"
                className="rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
              />
              <select
                value={appType}
                onChange={(e) => setAppType(e.target.value)}
                className="rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
              >
                <option value="corporate_web">Kurumsal Web (corporate_web)</option>
                <option value="ecommerce">E-Ticaret (ecommerce)</option>
                <option value="qr_menu">QR Menü (qr_menu)</option>
                <option value="erp_crm">ERP / CRM (erp_crm)</option>
                <option value="expo_mobile">Mobil Uygulama (expo_mobile)</option>
              </select>
            </div>

            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kısa teknik kapsam ve ürün açıklaması..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-400">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                />
                <span>Private GitHub Repositorisi olarak oluştur</span>
              </label>

              <button
                type="submit"
                disabled={scaffolding}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
              >
                {scaffolding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Rocket className="w-3.5 h-3.5" />
                )}
                <span>{scaffolding ? "Üretiliyor..." : "Repo & İskelet Oluştur"}</span>
              </button>
            </div>
          </form>

          {scaffoldResult && (
            <div className="rounded-2xl border border-[#30D158]/30 bg-[#30D158]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#30D158] font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {scaffoldResult.repo_full_name || scaffoldResult.repo_name || "Yeni repo"} başarıyla oluşturuldu.
                </span>
              </div>
              {(scaffoldResult.repo_url || scaffoldResult.html_url || scaffoldResult.url) && (
                <a
                  href={scaffoldResult.repo_url || scaffoldResult.html_url || scaffoldResult.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#30D158]/20 px-3 py-1 text-[#30D158] font-medium hover:bg-[#30D158]/30"
                >
                  <span>GitHub Reposunu Aç</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

