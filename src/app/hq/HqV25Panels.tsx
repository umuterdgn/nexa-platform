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
  Trash2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Play,
  Download,
  Image as ImageIcon,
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
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 min-h-[44px] py-2.5 text-xs font-medium text-white transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Otomasyon Tasarla</span>
        </button>
      </div>

      {/* Canlı n8n Akışları (Masaüstü Tablo + Mobil iOS Ayarlar Kartları) */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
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
          <>
            {/* Mobil iOS Ayarlar Satırları */}
            <div className="md:hidden divide-y divide-white/[0.06]">
              {automations.workflows.map((wf) => {
                const busy = Boolean(togglingIds[String(wf.id)]);
                return (
                  <div
                    key={String(wf.id)}
                    className="px-4 py-3.5 flex items-center justify-between gap-3 min-h-[64px]"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-medium text-white leading-snug break-words">
                        {wf.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400 tabular-nums">
                        <span>{wf.nodes_count} düğüm</span>
                        <span>&bull;</span>
                        <span>{formatDateTr(wf.updated_at)}</span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center justify-center min-h-[44px] pl-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggle(wf)}
                        aria-label={`${wf.name} durumunu değiştir`}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                          wf.active ? "bg-[#30D158]" : "bg-zinc-700"
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                            wf.active ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Masaüstü Tablo */}
            <div className="hidden md:block overflow-x-auto">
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
          </>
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
const PRESET_PROJECTS = [
  "Nexa ERP",
  "NexaEdu",
  "Tam Vaktinde",
  "NEXAKASAPOS",
  "StokNet",
  "Nexa Holding",
] as const;

const PLATFORM_GUIDES: Record<string, string[]> = {
  instagram: [
    "Meta for Developers → Uygulamanız → Instagram Graph API bölümünden uzun ömürlü (60 günlük) Page Access Token üretin.",
    "Instagram Business Account ID değerini Meta Business Suite veya Graph API Explorer (/me/accounts?fields=instagram_business_account) üzerinden alın.",
    "Gerekli izinler: instagram_basic, instagram_content_publish, pages_show_list.",
  ],
  linkedin: [
    "LinkedIn Developers → Uygulamanız → Auth sekmesinden 'w_organization_social' yetkili OAuth2 Access Token alın.",
    "Hesap / Sayfa ID alanına şirket sayfanızın URN kimliğini girin (örn: urn:li:organization:12345678).",
    "Kişisel profil için 'w_member_social' izni ve urn:li:person:... kimliği kullanılır.",
  ],
  x: [
    "X Developer Portal → Project & App → Keys and Tokens bölümünden OAuth 2.0 User Context Access Token oluşturun.",
    "Hesap ID alanına X kullanıcı kimliğinizi veya @kullaniciadi bilginizi girin.",
    "Gerekli yetkiler: tweet.read, tweet.write, users.read, offline.access.",
  ],
  facebook: [
    "Meta for Developers → Graph API Explorer üzerinden ilgili Facebook Sayfanız için Page Access Token üretin.",
    "Sayfa ID bilgisini Facebook Sayfa Hakkında → Sayfa Şeffaflığı bölümünden kopyalayın.",
    "Gerekli izinler: pages_manage_posts, pages_read_engagement.",
  ],
  youtube: [
    "Google Cloud Console → YouTube Data API v3 etkinleştirip OAuth 2.0 Refresh / Access Token alın.",
    "Hesap / Kanal ID alanına YouTube Studio → Özelleştirme → Temel Bilgiler'deki UC... ile başlayan Kanal ID'nizi yazın.",
    "Gerekli kapsam: https://www.googleapis.com/auth/youtube.upload.",
  ],
};

export function HqFinanceMediaView({
  data,
  notify,
  onRefresh,
}: {
  data: HqFinanceMediaData;
  notify: (type: "ok" | "err", text: string) => void;
  onRefresh: () => void;
}) {
  // Sosyal Medya Modal State
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [socialProjectPreset, setSocialProjectPreset] = useState<string>("Nexa ERP");
  const [socialCustomProject, setSocialCustomProject] = useState("");
  const [socialPlatform, setSocialPlatform] = useState<string>("instagram");
  const [socialLabel, setSocialLabel] = useState("");
  const [socialAccountId, setSocialAccountId] = useState("");
  const [socialToken, setSocialToken] = useState("");
  const [showGuide, setShowGuide] = useState(false);
  const [savingSocial, setSavingSocial] = useState(false);
  const [busySocialIds, setBusySocialIds] = useState<Record<string, boolean>>({});

  // Gelir / Gider Defteri Modal State
  const [ledgerModalOpen, setLedgerModalOpen] = useState(false);
  const [entryType, setEntryType] = useState<"income" | "expense">("income");
  const [ledgerAmount, setLedgerAmount] = useState("");
  const [ledgerProject, setLedgerProject] = useState("Nexa Holding");
  const [ledgerCategory, setLedgerCategory] = useState("");
  const [ledgerDescription, setLedgerDescription] = useState("");
  const [savingLedger, setSavingLedger] = useState(false);

  // Medya Galerisi State (Lightbox, Caption & Inline Render Oynatıcı)
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);
  const [expandedCaptions, setExpandedCaptions] = useState<Record<string, boolean>>({});
  const [playingRenders, setPlayingRenders] = useState<Record<string, boolean>>({});

  const handleConnectSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    const project_name =
      socialProjectPreset === "__custom__"
        ? socialCustomProject.trim()
        : socialProjectPreset;

    if (!project_name) {
      notify("err", "Lütfen bir ürün / proje adı girin.");
      return;
    }

    setSavingSocial(true);
    try {
      const res = await fetch("/api/hq/social-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_name,
          platform: socialPlatform,
          account_id: socialAccountId.trim(),
          access_token: socialToken.trim(),
          account_label: socialLabel.trim() || socialAccountId.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Hesap bağlanamadı.");
      }

      notify("ok", `${socialPlatform.toUpperCase()} hesabı (${socialLabel || socialAccountId}) bağlandı.`);
      setSocialLabel("");
      setSocialAccountId("");
      setSocialToken("");
      setSocialCustomProject("");
      setSocialModalOpen(false);
      onRefresh();
    } catch (err: any) {
      notify("err", err?.message || "Sosyal medya hesabı bağlanamadı.");
    } finally {
      setSavingSocial(false);
    }
  };

  const handleToggleSocial = async (id: string | number, currentStatus?: string) => {
    const key = String(id);
    if (busySocialIds[key]) return;
    const isActive = String(currentStatus || "active").toLowerCase() === "active";
    const nextStatus = isActive ? "paused" : "active";

    setBusySocialIds((p) => ({ ...p, [key]: true }));
    try {
      const res = await fetch(`/api/hq/social-accounts/${encodeURIComponent(key)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Durum güncellenemedi.");
      }
      notify("ok", `Hesap ${nextStatus === "active" ? "aktif edildi." : "duraklatıldı."}`);
      onRefresh();
    } catch (err: any) {
      notify("err", err?.message || "Hesap durumu değiştirilemedi.");
    } finally {
      setBusySocialIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleDeleteSocial = async (id: string | number, label: string) => {
    if (!window.confirm(`"${label}" sosyal medya hesabını silmek istediğinize emin misiniz?`)) {
      return;
    }
    const key = String(id);
    setBusySocialIds((p) => ({ ...p, [key]: true }));
    try {
      const res = await fetch(`/api/hq/social-accounts/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Hesap silinemedi.");
      }
      notify("ok", `"${label}" hesabı kaldırıldı.`);
      onRefresh();
    } catch (err: any) {
      notify("err", err?.message || "Hesap silinemedi.");
    } finally {
      setBusySocialIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleAddLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(ledgerAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      notify("err", "Geçerli bir tutar (TRY) giriniz.");
      return;
    }

    setSavingLedger(true);
    try {
      const res = await fetch("/api/hq/ledger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entry_type: entryType,
          amount: numericAmount,
          category: ledgerCategory.trim() || (entryType === "income" ? "Satış" : "Operasyon"),
          project_name: ledgerProject.trim() || "Nexa Holding",
          description: ledgerDescription.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Finans kaydı eklenemedi.");
      }

      notify(
        "ok",
        `${entryType === "income" ? "Gelir" : "Gider"} kaydı (${formatTry(numericAmount)}) eklendi.`,
      );
      setLedgerAmount("");
      setLedgerCategory("");
      setLedgerDescription("");
      setLedgerModalOpen(false);
      onRefresh();
    } catch (err: any) {
      notify("err", err?.message || "Defter kaydı eklenemedi.");
    } finally {
      setSavingLedger(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Gelir / Gider Defteri */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#0A84FF]" />
              Gelir &amp; Gider Defteri (Ledger)
            </h2>
            <span className="text-xs text-zinc-500 tabular-nums">
              {data.ledger.length} hareket
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLedgerModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-3.5 py-2 text-xs font-medium text-white transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Kayıt Ekle</span>
          </button>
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
                        {row.project_name && row.category && (
                          <span className="text-zinc-500"> &bull; {row.category}</span>
                        )}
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

        {/* Bağlı Sosyal Medya Hesapları Kartı */}
        <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[#0A84FF]" />
                Bağlı Sosyal Medya Hesapları
              </h2>
              <span className="text-xs text-zinc-500 tabular-nums">
                {data.social_accounts.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSocialModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-3.5 py-1.5 text-xs font-medium text-white transition cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Hesap Bağla</span>
            </button>
          </div>

          {data.social_accounts.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Bağlı sosyal medya hesabı bulunmuyor. Sağ üstten ilk hesabınızı bağlayın.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {data.social_accounts.map((acc, idx) => {
                const accId = acc.id ?? idx;
                const label =
                  acc.account_label || acc.account_name || acc.handle || acc.account_id || "Hesap";
                const isActive = String(acc.status || "active").toLowerCase() === "active";
                const busy = Boolean(busySocialIds[String(accId)]);
                return (
                  <div
                    key={String(accId)}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2 py-0.5 text-[10px] font-semibold uppercase">
                          {acc.platform || "Sosyal"}
                        </span>
                        <span className="text-sm font-medium text-white truncate">
                          {label}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500 truncate">
                        {acc.project_name || "Nexa Holding"}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {acc.id !== undefined && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleSocial(acc.id!, acc.status)}
                            title={isActive ? "Duraklat" : "Aktifleştir"}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer disabled:opacity-40 ${
                              isActive ? "bg-[#30D158]" : "bg-zinc-700"
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                isActive ? "translate-x-4.5" : "translate-x-0.5"
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteSocial(acc.id!, label)}
                            title="Hesabı Sil"
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Üretilen Videolar & Medya Galerisi (media_queue + FFmpeg renders) */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Film className="w-4 h-4 text-[#0A84FF]" />
            Üretilen Videolar &amp; Medya Galerisi
          </h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {(data.media_queue || []).length} içerik &bull; {data.renders.length} FFmpeg video
          </span>
        </div>

        {(data.media_queue || []).length === 0 && data.renders.length === 0 ? (
          <p className="py-10 text-center text-xs text-zinc-500">
            Henüz üretilmiş video veya medya içeriği bulunmuyor.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {/* 1. media_queue (Reels / Story / Carousel / Poster) */}
            {(data.media_queue || []).map((item) => {
              const itemKey = String(item.id);
              const firstImage =
                Array.isArray(item.media_urls) && item.media_urls.length > 0
                  ? item.media_urls[0]
                  : null;
              const downloadHref = item.video_url || firstImage || item.pdf_url || null;
              const statusLower = String(item.status || "").toLowerCase();
              const isPublished =
                statusLower === "published" ||
                statusLower === "done" ||
                statusLower === "yayinlandi";
              const isCaptionOpen = Boolean(expandedCaptions[itemKey]);

              return (
                <div
                  key={`mq-${itemKey}`}
                  className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-3">
                    {item.video_url ? (
                      <video
                        src={item.video_url}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full rounded-xl bg-black max-h-[420px] object-contain"
                      />
                    ) : firstImage ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            url: firstImage,
                            title: `${item.project_name} — ${item.format_type}`,
                          })
                        }
                        className="block w-full overflow-hidden rounded-xl bg-black border border-white/[0.06] cursor-pointer group relative"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={firstImage}
                          alt={item.theme || item.project_name}
                          className="w-full max-h-[340px] object-cover group-hover:scale-[1.02] transition-transform"
                        />
                        <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-2.5 py-1 text-[10px] text-white inline-flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          Tam Ekran
                        </span>
                      </button>
                    ) : (
                      <div className="h-36 rounded-xl bg-[#0A0A0C] border border-white/[0.06] flex items-center justify-center text-xs text-zinc-500">
                        Önizleme yok
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-[11px] font-medium">
                          {item.format_type || "Medya"}
                        </span>
                        <span className="text-xs font-semibold text-white truncate max-w-[140px]">
                          {item.project_name}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                          isPublished
                            ? "bg-[#30D158]/15 text-[#30D158]"
                            : "bg-[#FF9F0A]/15 text-[#FF9F0A]"
                        }`}
                      >
                        {isPublished ? "Yayınlandı" : "Bekliyor"}
                      </span>
                    </div>

                    {item.caption && (
                      <div className="space-y-1">
                        <p
                          className={`text-xs text-zinc-300 leading-relaxed ${
                            isCaptionOpen ? "" : "line-clamp-2"
                          }`}
                        >
                          {item.caption}
                        </p>
                        {item.caption.length > 90 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCaptions((p) => ({ ...p, [itemKey]: !p[itemKey] }))
                            }
                            className="text-[11px] font-medium text-[#0A84FF] hover:underline cursor-pointer"
                          >
                            {isCaptionOpen ? "Daha Az Göster" : "Açıklamayı Oku"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                      {formatDateTr(item.created_at)}
                    </span>
                    {downloadHref && (
                      <a
                        href={downloadHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] px-3.5 min-h-[44px] sm:min-h-[34px] text-xs font-medium text-white transition"
                      >
                        <Download className="w-3.5 h-3.5 text-[#0A84FF]" />
                        <span>İndir / Aç</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}

            {/* 2. FFmpeg Dinamik .mp4 Render'ları (Proxy Video Stream) */}
            {data.renders.map((r) => {
              const streamUrl = `/api/hq/renders/${encodeURIComponent(r.filename)}`;
              const isPlaying = Boolean(playingRenders[r.filename]);
              return (
                <div
                  key={`render-${r.filename}`}
                  className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-3">
                    {isPlaying ? (
                      <video
                        src={streamUrl}
                        controls
                        autoPlay
                        playsInline
                        preload="metadata"
                        className="w-full rounded-xl bg-black max-h-[420px] object-contain"
                      />
                    ) : (
                      <div className="rounded-xl bg-[#0A0A0C] border border-white/[0.06] p-5 flex flex-col items-center justify-center gap-2.5 min-h-[160px]">
                        <div className="h-11 w-11 rounded-2xl bg-[#0A84FF]/15 text-[#0A84FF] flex items-center justify-center">
                          <Film className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-mono text-zinc-300 text-center break-all">
                          {r.filename}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-zinc-400 tabular-nums">
                      <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-zinc-300">
                        FFmpeg MP4
                      </span>
                      <span>{Number(r.size_kb || 0).toLocaleString("tr-TR")} KB</span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                      {formatDateTr(r.created_at)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPlayingRenders((p) => ({
                            ...p,
                            [r.filename]: !p[r.filename],
                          }))
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-3.5 min-h-[44px] sm:min-h-[34px] text-xs font-medium text-white transition cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{isPlaying ? "Kapat" : "İzle"}</span>
                      </button>
                      <a
                        href={streamUrl}
                        download={r.filename}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] px-3 min-h-[44px] sm:min-h-[34px] text-xs text-zinc-200 transition"
                        title="İndir"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* TAM EKRAN GÖRSEL LIGHTBOX */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="w-full max-w-4xl flex items-center justify-between pb-3 text-white">
            <span className="text-sm font-medium truncate">{lightboxImage.title}</span>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxImage.url}
            alt={lightboxImage.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-full rounded-2xl object-contain border border-white/10"
          />
        </div>
      )}

      {/* MODAL 1: SOSYAL MEDYA HESABI BAĞLA */}
      {socialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#141417] p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-semibold text-white">Sosyal Medya Hesabı Bağla</h3>
              <button
                type="button"
                onClick={() => setSocialModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConnectSocial} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    Ürün / Proje
                  </label>
                  <select
                    value={socialProjectPreset}
                    onChange={(e) => setSocialProjectPreset(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                  >
                    {PRESET_PROJECTS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                    <option value="__custom__">Diğer (Serbest Metin)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">Platform</label>
                  <select
                    value={socialPlatform}
                    onChange={(e) => setSocialPlatform(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="x">X (Twitter)</option>
                    <option value="facebook">Facebook</option>
                    <option value="youtube">YouTube</option>
                  </select>
                </div>
              </div>

              {socialProjectPreset === "__custom__" && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    Özel Proje Adı
                  </label>
                  <input
                    required
                    value={socialCustomProject}
                    onChange={(e) => setSocialCustomProject(e.target.value)}
                    placeholder="Örn: Nexa Commerce"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    Hesap Etiketi
                  </label>
                  <input
                    required
                    value={socialLabel}
                    onChange={(e) => setSocialLabel(e.target.value)}
                    placeholder="@nexaerp"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    Hesap / Sayfa ID
                  </label>
                  <input
                    required
                    value={socialAccountId}
                    onChange={(e) => setSocialAccountId(e.target.value)}
                    placeholder="17841400..."
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Access Token
                </label>
                <input
                  type="password"
                  required
                  value={socialToken}
                  onChange={(e) => setSocialToken(e.target.value)}
                  placeholder="••••••••••••••••••••"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                />
              </div>

              {/* Katlanabilir Hızlı Rehber Kutusu */}
              <div className="rounded-xl border border-white/[0.08] bg-[#0A0A0C] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <HelpCircle className="w-3.5 h-3.5 text-[#0A84FF]" />
                    ID &amp; Token Nereden Alınır? ({socialPlatform.toUpperCase()})
                  </span>
                  {showGuide ? (
                    <ChevronUp className="w-3.5 h-3.5 text-zinc-500" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                  )}
                </button>
                {showGuide && (
                  <div className="px-3.5 pb-3 pt-1 border-t border-white/[0.06] space-y-1.5 text-[11px] text-zinc-400 leading-relaxed">
                    {(PLATFORM_GUIDES[socialPlatform] || []).map((line, i) => (
                      <p key={i}>• {line}</p>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSocialModalOpen(false)}
                  className="rounded-xl border border-white/[0.08] px-4 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={savingSocial}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
                >
                  {savingSocial && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingSocial ? "Bağlanıyor..." : "Hesabı Bağla"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MANUEL GELİR / GİDER KAYDI EKLE */}
      {ledgerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#141417] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-semibold text-white">Manuel Finans Kaydı Ekle</h3>
              <button
                type="button"
                onClick={() => setLedgerModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLedger} className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#0A0A0C] p-1">
                <button
                  type="button"
                  onClick={() => setEntryType("income")}
                  className={`py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    entryType === "income"
                      ? "bg-[#30D158]/20 text-[#30D158]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Gelir (+)
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType("expense")}
                  className={`py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    entryType === "expense"
                      ? "bg-[#FF453A]/20 text-[#FF453A]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Gider (-)
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Tutar (TRY)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step="any"
                  value={ledgerAmount}
                  onChange={(e) => setLedgerAmount(e.target.value)}
                  placeholder="Örn: 25000"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm tabular-nums text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">Proje</label>
                  <input
                    required
                    list="hq-project-presets"
                    value={ledgerProject}
                    onChange={(e) => setLedgerProject(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                  />
                  <datalist id="hq-project-presets">
                    {PRESET_PROJECTS.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">Kategori</label>
                  <input
                    required
                    value={ledgerCategory}
                    onChange={(e) => setLedgerCategory(e.target.value)}
                    placeholder={entryType === "income" ? "Abonelik / Proje" : "Sunucu / API / Reklam"}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">Açıklama</label>
                <textarea
                  rows={2}
                  value={ledgerDescription}
                  onChange={(e) => setLedgerDescription(e.target.value)}
                  placeholder="Kısa finansal not..."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLedgerModalOpen(false)}
                  className="rounded-xl border border-white/[0.08] px-4 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={savingLedger}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
                >
                  {savingLedger && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingLedger ? "Kaydediliyor..." : "Kaydet"}</span>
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

