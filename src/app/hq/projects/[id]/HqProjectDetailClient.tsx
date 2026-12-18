"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  ExternalLink,
  GitBranch,
  Globe,
  Film,
  Save,
  Sparkles,
  BookOpen,
  Users,
  Sliders,
  Plus,
  X,
  Loader2,
  AlertCircle,
  Info,
  Play,
  CheckCircle2,
} from "lucide-react";
import type {
  HqProject,
  HqMediaQueueItem,
  HqLead,
  HqRenderedVideoResult,
} from "@/types/hq";

type DetailTab = "settings" | "memory" | "activity";

const MARKET_PRESETS = ["TR/tr", "GLOBAL/en", "MENA/ar", "DACH/de"];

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

function normalizeMarkets(raw: HqProject["target_markets"]): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((m) => {
        if (typeof m === "string") return m.trim();
        if (m && typeof m === "object") {
          const left = m.market || m.country || m.code || "";
          const right = m.lang || "";
          return left && right ? `${left}/${right}` : left || right;
        }
        return "";
      })
      .filter(Boolean);
  }
  if (typeof raw === "string" && raw.trim()) {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseDeepContext(raw?: string | null): {
  codebase: string;
  recentUpdates: string;
  other: string;
} {
  if (!raw || !raw.trim()) {
    return { codebase: "", recentUpdates: "", other: "" };
  }

  const codeMarker = "[CANLI KOD TABANI]";
  const newsMarker = "[SON YENILIKLER & GELISTIRMELER]";

  const codeIdx = raw.indexOf(codeMarker);
  const newsIdx = raw.indexOf(newsMarker);

  if (codeIdx === -1 && newsIdx === -1) {
    return { codebase: "", recentUpdates: "", other: raw.trim() };
  }

  let codebase = "";
  let recentUpdates = "";
  let other = "";

  if (codeIdx !== -1 && newsIdx !== -1) {
    if (codeIdx < newsIdx) {
      other = raw.slice(0, codeIdx).trim();
      codebase = raw.slice(codeIdx + codeMarker.length, newsIdx).trim();
      recentUpdates = raw.slice(newsIdx + newsMarker.length).trim();
    } else {
      other = raw.slice(0, newsIdx).trim();
      recentUpdates = raw.slice(newsIdx + newsMarker.length, codeIdx).trim();
      codebase = raw.slice(codeIdx + codeMarker.length).trim();
    }
  } else if (codeIdx !== -1) {
    other = raw.slice(0, codeIdx).trim();
    codebase = raw.slice(codeIdx + codeMarker.length).trim();
  } else if (newsIdx !== -1) {
    other = raw.slice(0, newsIdx).trim();
    recentUpdates = raw.slice(newsIdx + newsMarker.length).trim();
  }

  return { codebase, recentUpdates, other };
}

export function HqProjectDetailClient({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [project, setProject] = useState<HqProject | null>(null);
  const [recentContents, setRecentContents] = useState<HqMediaQueueItem[]>([]);
  const [recentLeads, setRecentLeads] = useState<HqLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<DetailTab>("settings");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Tek tık aksiyon state
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Video üretim state
  const [videoPanelOpen, setVideoPanelOpen] = useState(false);
  const [videoTheme, setVideoTheme] = useState<"dark_tech" | "bold_editorial" | "cinematic_broll">("dark_tech");
  const [videoLang, setVideoLang] = useState<"tr" | "en" | "ar" | "de">("tr");
  const [renderingVideo, setRenderingVideo] = useState(false);
  const [renderedVideo, setRenderedVideo] = useState<HqRenderedVideoResult | null>(null);

  // Düzenlenebilir form state
  const [form, setForm] = useState({
    name: "",
    category: "",
    status: "active",
    priority_weight: 5,
    app_url: "",
    github_repo: "",
    accent_color: "#0A84FF",
    asset_folder: "",
    description: "",
    target_audience: "",
    brand_voice: "",
    keywords: "",
    target_markets: [] as string[],
  });
  const [newMarketInput, setNewMarketInput] = useState("");

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const populateForm = (p: HqProject) => {
    setForm({
      name: p.name || "",
      category: p.category || "",
      status: String(p.status || "active"),
      priority_weight: Number(p.priority_weight ?? 5),
      app_url: p.app_url || "",
      github_repo: p.github_repo || "",
      accent_color: p.accent_color || "#0A84FF",
      asset_folder: p.asset_folder || "",
      description: p.description || "",
      target_audience: p.target_audience || "",
      brand_voice: p.brand_voice || "",
      keywords: Array.isArray(p.keywords) ? p.keywords.join(", ") : p.keywords || "",
      target_markets: normalizeMarkets(p.target_markets),
    });
  };

  const fetchDetail = useCallback(async () => {
    setError("");
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(projectId)}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok || !json.project) {
        throw new Error(json.error || "Proje detayı yüklenemedi.");
      }
      setProject(json.project);
      populateForm(json.project);
      setRecentContents(Array.isArray(json.recent_contents) ? json.recent_contents : []);
      setRecentLeads(Array.isArray(json.recent_leads) ? json.recent_leads : []);
    } catch (err: any) {
      setError(err?.message || "Proje verisi alınamadı.");
    } finally {
      setLoading(false);
    }
  }, [projectId, router]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleQuickStatusChange = async (nextStatus: string) => {
    if (!project || statusUpdating) return;
    setStatusUpdating(true);
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(projectId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Durum güncellenemedi.");
      }
      if (json.project) {
        setProject(json.project);
        populateForm(json.project);
      } else {
        setProject((p) => (p ? { ...p, status: nextStatus } : p));
        setForm((f) => ({ ...f, status: nextStatus }));
      }
      notify("ok", `Proje durumu "${nextStatus}" olarak güncellendi.`);
    } catch (err: any) {
      notify("err", err?.message || "Durum değiştirilemedi.");
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleSyncNow = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(projectId)}/sync`, {
        method: "POST",
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Repo senkronizasyonu başarısız.");
      }
      notify("ok", "Repo başarıyla senkronize edildi. Güncel hafıza ve commit SHA yenileniyor.");
      await fetchDetail();
    } catch (err: any) {
      notify("err", err?.message || "Senkronizasyon hatası.");
    } finally {
      setSyncing(false);
    }
  };

  const handleRenderVideo = async () => {
    if (renderingVideo) return;
    setRenderingVideo(true);
    setRenderedVideo(null);
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(projectId)}/render-video`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: videoTheme, lang: videoLang }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Video üretilemedi.");
      }
      const vid: HqRenderedVideoResult | null = json.video || json.data?.video || null;
      setRenderedVideo(vid);
      notify(
        "ok",
        vid?.public_video_url
          ? "Tanıtım videosu başarıyla üretildi ve önizlemeye hazır."
          : "Video üretim isteği başarıyla işlendi.",
      );
      fetchDetail();
    } catch (err: any) {
      notify("err", err?.message || "Video üretimi sırasında hata oluştu.");
    } finally {
      setRenderingVideo(false);
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(projectId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          category: form.category.trim(),
          status: form.status,
          priority_weight: Number(form.priority_weight || 5),
          app_url: form.app_url.trim(),
          github_repo: form.github_repo.trim(),
          accent_color: form.accent_color.trim(),
          asset_folder: form.asset_folder.trim(),
          description: form.description.trim(),
          target_audience: form.target_audience.trim(),
          brand_voice: form.brand_voice.trim(),
          keywords: form.keywords.trim(),
          target_markets: form.target_markets,
        }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Değişiklikler kaydedilemedi.");
      }
      if (json.project) {
        setProject(json.project);
        populateForm(json.project);
      }
      notify("ok", "Proje ayarları başarıyla kaydedildi.");
    } catch (err: any) {
      notify("err", err?.message || "Kaydetme hatası.");
    } finally {
      setSaving(false);
    }
  };

  const addMarket = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    if (!form.target_markets.includes(clean)) {
      setForm((f) => ({ ...f, target_markets: [...f.target_markets, clean] }));
    }
    setNewMarketInput("");
  };

  const removeMarket = (val: string) => {
    setForm((f) => ({
      ...f,
      target_markets: f.target_markets.filter((m) => m !== val),
    }));
  };

  const parsedContext = useMemo(
    () => parseDeepContext(project?.deep_context),
    [project?.deep_context],
  );

  const githubUrl = project?.github_repo
    ? project.github_repo.startsWith("http")
      ? project.github_repo
      : `https://github.com/${project.github_repo}`
    : null;

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 pb-24 md:pb-12">
      {/* Üst Navigasyon */}
      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0A0A0C]/90 backdrop-blur-xl">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/hq/projects"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 text-zinc-300 transition shrink-0"
              title="Projelere Dön"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: project?.accent_color || "#0A84FF" }}
                />
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  {project?.name || "Proje Detayı"}
                </h1>
              </div>
              <p className="text-[11px] text-zinc-500 tabular-nums truncate">
                {project?.github_repo || "—"}
                {project?.last_commit_sha ? ` • ${project.last_commit_sha.slice(0, 7)}` : ""}
                {project?.last_scanned_at
                  ? ` • Son tarama: ${formatDateTr(project.last_scanned_at)}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {project?.app_url && (
              <a
                href={project.app_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 px-3 py-2 text-xs text-zinc-200 transition"
              >
                <Globe className="w-3.5 h-3.5 text-[#0A84FF]" />
                <span>Canlı URL</span>
                <ExternalLink className="w-3 h-3 text-zinc-500" />
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 px-3 py-2 text-xs text-zinc-200 transition"
              >
                <GitBranch className="w-3.5 h-3.5 text-zinc-400" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 text-zinc-500" />
              </a>
            )}
            <select
              value={form.status}
              disabled={statusUpdating || !project}
              onChange={(e) => handleQuickStatusChange(e.target.value)}
              className="rounded-xl border border-white/[0.08] bg-[#141417] px-3 min-h-[44px] sm:min-h-[38px] text-xs font-medium text-white focus:border-[#0A84FF] focus:outline-none"
            >
              <option value="active">Aktif</option>
              <option value="paused">Duraklatıldı</option>
              <option value="archived">Arşiv</option>
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Toast */}
        {toast && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs font-medium flex items-center justify-between ${
              toast.type === "ok"
                ? "border-[#30D158]/30 bg-[#30D158]/10 text-[#30D158]"
                : "border-[#FF453A]/30 bg-[#FF453A]/10 text-[#FF453A]"
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-[#FF453A]/30 bg-[#FF453A]/10 px-5 py-4 text-xs text-[#FF453A] flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-28 rounded-2xl bg-zinc-900/70 border border-white/[0.08]" />
            <div className="h-96 rounded-2xl bg-zinc-900/70 border border-white/[0.08]" />
          </div>
        ) : !project ? (
          <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 py-16 text-center space-y-3">
            <p className="text-sm text-zinc-300">Proje bulunamadı.</p>
            <Link
              href="/hq/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] px-4 py-2 text-xs font-medium text-white"
            >
              Projelere Dön
            </Link>
          </div>
        ) : (
          <>
            {/* TEK TIK AKSİYON & VİDEO ÜRETİM KARTI */}
            <section className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-xs font-medium">
                      {project.category || "Ürün"}
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      Öncelik: {project.priority_weight ?? 5}/10
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      &bull; {recentContents.length} içerik &bull; {recentLeads.length} lead
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Tek tıkla GitHub kod tabanını tarayın veya canlı ekran görüntülü yeni tanıtım videosu üretin.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={handleSyncNow}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#141417] hover:bg-zinc-800 px-4 min-h-[44px] text-xs font-medium text-white transition disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 text-[#0A84FF] ${syncing ? "animate-spin" : ""}`} />
                    <span>{syncing ? "Senkronlanıyor..." : "Şimdi Repo Senkronla"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVideoPanelOpen((v) => !v)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 min-h-[44px] text-xs font-medium text-white transition cursor-pointer"
                  >
                    <Film className="w-4 h-4" />
                    <span>Yeni Tanıtım Videosu Üret</span>
                  </button>
                </div>
              </div>

              {/* Video Üretim Kontrol Paneli */}
              {videoPanelOpen && (
                <div className="pt-4 border-t border-white/[0.08] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-400">
                        Video Teması
                      </label>
                      <select
                        value={videoTheme}
                        onChange={(e) => setVideoTheme(e.target.value as any)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                      >
                        <option value="dark_tech">Dark Tech (dark_tech)</option>
                        <option value="bold_editorial">Bold Editorial (bold_editorial)</option>
                        <option value="cinematic_broll">Cinematic B-Roll (cinematic_broll)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-400">
                        Hedef Dil
                      </label>
                      <select
                        value={videoLang}
                        onChange={(e) => setVideoLang(e.target.value as any)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                      >
                        <option value="tr">Türkçe (tr)</option>
                        <option value="en">İngilizce (en)</option>
                        <option value="ar">Arapça (ar)</option>
                        <option value="de">Almanca (de)</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={renderingVideo}
                      onClick={handleRenderVideo}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#30D158] hover:bg-[#30D158]/90 text-black font-semibold min-h-[44px] px-4 text-xs transition disabled:opacity-40 cursor-pointer"
                    >
                      {renderingVideo ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      <span>{renderingVideo ? "Video Üretiliyor..." : "Render Başlat"}</span>
                    </button>
                  </div>

                  {renderedVideo?.public_video_url && (
                    <div className="rounded-2xl border border-[#30D158]/30 bg-[#0A0A0C] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-[#30D158] font-medium">
                          <CheckCircle2 className="w-4 h-4" />
                          Yeni Tanıtım Videosu Hazır ({renderedVideo.theme || videoTheme}
                          {renderedVideo.duration_sec ? ` • ${renderedVideo.duration_sec}sn` : ""})
                        </span>
                        <a
                          href={renderedVideo.public_video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0A84FF] hover:underline"
                        >
                          <span>Yeni Sekmede Aç</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <video
                        src={renderedVideo.public_video_url}
                        controls
                        playsInline
                        className="w-full rounded-xl bg-black max-h-[460px] object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* 3 SEKMELİ DETAY ALANI */}
            <div className="inline-flex flex-wrap rounded-2xl border border-white/[0.08] bg-[#141417] p-1 gap-1">
              {(
                [
                  { id: "settings", label: "Temel & Pazarlama Ayarları", icon: <Sliders className="w-4 h-4" /> },
                  { id: "memory", label: "Canlı Repo Hafızası", icon: <BookOpen className="w-4 h-4" /> },
                  {
                    id: "activity",
                    label: `İçerikler (${recentContents.length}) & Lead (${recentLeads.length})`,
                    icon: <Users className="w-4 h-4" />,
                  },
                ] as { id: DetailTab; label: string; icon: React.ReactNode }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl text-xs font-medium transition cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[#0A84FF] text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* SEKME 1: TEMEL & PAZARLAMA AYARLARI */}
            {activeTab === "settings" && (
              <form
                onSubmit={handleSaveForm}
                className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-7 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">Proje Adı *</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">Kategori</label>
                    <input
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="Örn: İnşaat ERP, Restoran POS, SaaS"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">Durum</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                    >
                      <option value="active">Aktif (active)</option>
                      <option value="paused">Duraklatıldı (paused)</option>
                      <option value="archived">Arşiv (archived)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      Öncelik Ağırlığı (1–10): <strong className="text-white">{form.priority_weight}</strong>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={form.priority_weight}
                      onChange={(e) =>
                        setForm({ ...form, priority_weight: Number(e.target.value) })
                      }
                      className="w-full accent-[#0A84FF] h-10"
                    />
                  </div>
                </div>

                {/* Canlı Demo URL + Bilgilendirme Notu */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-zinc-400">
                    Canlı Demo / Ürün URL&apos;si (app_url)
                  </label>
                  <input
                    value={form.app_url}
                    onChange={(e) => setForm({ ...form, app_url: e.target.value })}
                    placeholder="https://erp.nxa.com.tr"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                  />
                  <div className="flex items-start gap-2 rounded-xl border border-[#0A84FF]/25 bg-[#0A84FF]/10 px-3.5 py-2.5 text-xs text-sky-200">
                    <Info className="w-4 h-4 text-[#0A84FF] shrink-0 mt-0.5" />
                    <span>
                      <strong>İpucu:</strong> <code className="text-white">nxa.com.tr</code> yerine
                      ürünün kendi canlı URL&apos;si girildiğinde video motoru otomatik ekran görüntüsü
                      çekerek tanıtım videolarında kullanır.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      GitHub Repositorisi (github_repo)
                    </label>
                    <input
                      value={form.github_repo}
                      onChange={(e) => setForm({ ...form, github_repo: e.target.value })}
                      placeholder="umuterdgn/stoknet"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      Vurgu Rengi (accent_color)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(form.accent_color) ? form.accent_color : "#0A84FF"}
                        onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                        className="h-10 w-12 rounded-xl border border-white/[0.08] bg-[#0A0A0C] p-1 cursor-pointer"
                      />
                      <input
                        value={form.accent_color}
                        onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                        placeholder="#0A84FF"
                        className="flex-1 rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#0A84FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      Medya Varlık Klasörü (asset_folder)
                    </label>
                    <input
                      value={form.asset_folder}
                      onChange={(e) => setForm({ ...form, asset_folder: e.target.value })}
                      placeholder="assets/nexa-erp"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Açıklama & Pazarlama Metinleri */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      Ürün Açıklaması (description)
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-400">
                        Hedef Kitle (target_audience)
                      </label>
                      <textarea
                        rows={2}
                        value={form.target_audience}
                        onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-400">
                        Marka Sesi / Tonu (brand_voice)
                      </label>
                      <textarea
                        rows={2}
                        value={form.brand_voice}
                        onChange={(e) => setForm({ ...form, brand_voice: e.target.value })}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      Anahtar Kelimeler (keywords)
                    </label>
                    <input
                      value={form.keywords}
                      onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                      placeholder="şantiye erp, 5d bim, offline pwa, hakediş"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Hedef Pazarlar / Diller (target_markets) */}
                <div className="space-y-3 pt-2 border-t border-white/[0.06]">
                  <label className="block text-xs font-medium text-zinc-400">
                    Hedef Pazarlar &amp; Diller (target_markets)
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {form.target_markets.map((m) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#0A84FF]/30 bg-[#0A84FF]/15 px-3 py-1 text-xs font-medium text-[#0A84FF]"
                      >
                        <span>{m}</span>
                        <button
                          type="button"
                          onClick={() => removeMarket(m)}
                          className="hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    {form.target_markets.length === 0 && (
                      <span className="text-xs text-zinc-500">Henüz pazar etiketi eklenmedi.</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {MARKET_PRESETS.filter((p) => !form.target_markets.includes(p)).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => addMarket(preset)}
                        className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0A0A0C] hover:bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-300 cursor-pointer"
                      >
                        <Plus className="w-3 h-3 text-[#0A84FF]" />
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 max-w-sm">
                    <input
                      value={newMarketInput}
                      onChange={(e) => setNewMarketInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addMarket(newMarketInput);
                        }
                      }}
                      placeholder="Özel ekle (Örn: UK/en)"
                      className="flex-1 rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addMarket(newMarketInput)}
                      className="rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 px-3.5 text-xs font-medium text-white cursor-pointer"
                    >
                      Ekle
                    </button>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-white/[0.08]">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-6 min-h-[44px] text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer w-full sm:w-auto"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}</span>
                  </button>
                </div>
              </form>
            )}

            {/* SEKME 2: CANLI REPO HAFIZASI (deep_context) */}
            {activeTab === "memory" && (
              <div className="space-y-4">
                {!project.deep_context ? (
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 py-14 text-center space-y-3">
                    <Sparkles className="w-7 h-7 text-zinc-600 mx-auto" />
                    <p className="text-sm text-zinc-400">
                      Bu proje için henüz repo hafızası (`deep_context`) oluşturulmamış.
                    </p>
                    <button
                      type="button"
                      onClick={handleSyncNow}
                      disabled={syncing}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] px-4 py-2 text-xs font-medium text-white cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
                      <span>Şimdi Repo Senkronla</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {parsedContext.codebase && (
                      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-6 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0A84FF]">
                            <GitBranch className="w-4 h-4" />
                            Canlı Kod Tabanı
                          </span>
                          {project.last_commit_sha && (
                            <code className="text-[11px] text-zinc-400">
                              SHA: {project.last_commit_sha.slice(0, 7)}
                            </code>
                          )}
                        </div>
                        <pre className="whitespace-pre-wrap font-mono text-xs text-zinc-200 leading-relaxed bg-[#0A0A0C] rounded-xl border border-white/[0.06] p-4 overflow-x-auto">
                          {parsedContext.codebase}
                        </pre>
                      </div>
                    )}

                    {parsedContext.recentUpdates && (
                      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-6 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30D158]">
                            <Sparkles className="w-4 h-4" />
                            Son Yenilikler &amp; Geliştirmeler
                          </span>
                        </div>
                        <pre className="whitespace-pre-wrap font-mono text-xs text-zinc-200 leading-relaxed bg-[#0A0A0C] rounded-xl border border-white/[0.06] p-4 overflow-x-auto">
                          {parsedContext.recentUpdates}
                        </pre>
                      </div>
                    )}

                    {parsedContext.other && (
                      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-6 space-y-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Genel Bağlam Özeti
                        </span>
                        <pre className="whitespace-pre-wrap font-mono text-xs text-zinc-300 leading-relaxed bg-[#0A0A0C] rounded-xl border border-white/[0.06] p-4 overflow-x-auto">
                          {parsedContext.other}
                        </pre>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* SEKME 3: SON ÜRETİLEN İÇERİKLER & LEAD ÖZETİ */}
            {activeTab === "activity" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Son Üretilen İçerikler */}
                <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Film className="w-4 h-4 text-[#0A84FF]" />
                      Son Üretilen İçerikler
                    </h2>
                    <span className="text-xs text-zinc-500 tabular-nums">
                      {recentContents.length} kayıt
                    </span>
                  </div>

                  {recentContents.length === 0 ? (
                    <p className="py-10 text-center text-xs text-zinc-500">
                      Bu proje için henüz içerik üretilmemiş.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentContents.map((c) => {
                        const mediaHref =
                          c.video_url ||
                          (Array.isArray(c.media_urls) && c.media_urls[0]) ||
                          c.pdf_url ||
                          null;
                        return (
                          <div
                            key={String(c.id)}
                            className="rounded-xl border border-white/[0.06] bg-[#141417] p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-1.5">
                                <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-[11px] font-medium">
                                  {c.format_type || "İçerik"}
                                </span>
                                {c.theme && (
                                  <span className="text-zinc-400 font-mono text-[11px]">
                                    {c.theme}
                                  </span>
                                )}
                              </div>
                              <span className="rounded-full bg-white/[0.06] text-zinc-300 px-2.5 py-0.5 text-[10px]">
                                {c.status}
                              </span>
                            </div>

                            {c.video_url && (
                              <video
                                src={c.video_url}
                                controls
                                playsInline
                                preload="metadata"
                                className="w-full rounded-xl bg-black max-h-[260px] object-contain"
                              />
                            )}

                            {c.caption && (
                              <p className="text-xs text-zinc-400 line-clamp-2">{c.caption}</p>
                            )}

                            <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                              <span className="tabular-nums">{formatDateTr(c.created_at)}</span>
                              {mediaHref && (
                                <a
                                  href={mediaHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#0A84FF] hover:underline"
                                >
                                  <span>Medyayı Aç</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Son Lead'ler */}
                <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#0A84FF]" />
                      Son Lead Özeti
                    </h2>
                    <span className="text-xs text-zinc-500 tabular-nums">
                      {recentLeads.length} kayıt
                    </span>
                  </div>

                  {recentLeads.length === 0 ? (
                    <p className="py-10 text-center text-xs text-zinc-500">
                      Bu proje için henüz lead kaydı bulunmuyor.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/[0.06]">
                      {recentLeads.map((lead, idx) => (
                        <div
                          key={String(lead.id ?? idx)}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {lead.company_name || lead.name || lead.contact_name || "Potansiyel Müşteri"}
                            </div>
                            <div className="text-xs text-zinc-500 truncate">
                              {lead.email || lead.contact_email || "—"} &bull;{" "}
                              {formatDateTr(lead.created_at)}
                            </div>
                          </div>
                          <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-[11px] font-medium shrink-0">
                            {lead.status || lead.stage || "Yeni"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
