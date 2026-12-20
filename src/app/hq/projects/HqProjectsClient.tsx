"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  FolderKanban,
  GitBranch,
  Globe,
  ExternalLink,
  Search,
  Sparkles,
  Users,
  Film,
  AlertCircle,
  X,
  ArrowRight,
  Loader2,
  Clock,
  Save,
  Upload,
  CheckCircle2,
} from "lucide-react";
import type { HqProject } from "@/types/hq";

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

function getStatusBadge(status?: string) {
  const s = String(status || "active").toLowerCase();
  if (s === "active") {
    return { cls: "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/25", label: "Aktif" };
  }
  if (s === "paused") {
    return { cls: "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/25", label: "Duraklatıldı" };
  }
  return { cls: "bg-white/[0.06] text-zinc-400 border-white/[0.08]", label: "Arşiv" };
}

function extractMarketTags(project: HqProject): string[] {
  if (Array.isArray(project.target_markets) && project.target_markets.length > 0) {
    return project.target_markets
      .map((m) => {
        if (typeof m === "string") return m;
        if (m && typeof m === "object") {
          const left = m.market || m.country || m.code || "";
          const right = m.lang || "";
          return left && right ? `${left}/${right}` : left || right;
        }
        return "";
      })
      .filter(Boolean);
  }
  if (typeof project.target_markets === "string" && project.target_markets.trim()) {
    return project.target_markets
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (Array.isArray(project.languages) && project.languages.length > 0) {
    return project.languages;
  }
  return [];
}

export function HqProjectsClient() {
  const router = useRouter();
  const [projects, setProjects] = useState<HqProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncingIds, setSyncingIds] = useState<Record<string, boolean>>({});
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const [savingUrlIds, setSavingUrlIds] = useState<Record<string, boolean>>({});
  const [uploadingAssetIds, setUploadingAssetIds] = useState<Record<string, boolean>>({});
  const [uploadedAssetNames, setUploadedAssetNames] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "archived">("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchProjects = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      setError("");
      try {
        const res = await fetch("/api/hq/projects", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/hq/login");
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) {
          throw new Error(json.error || "Projeler yüklenemedi.");
        }
        const list = Array.isArray(json.projects) ? json.projects : [];
        setProjects(list);
        setUrlDrafts((prev) => {
          const next = { ...prev };
          for (const p of list as HqProject[]) {
            const k = String(p.id);
            if (next[k] === undefined) {
              next[k] = p.app_url || "";
            }
          }
          return next;
        });
      } catch (err: any) {
        setError(err?.message || "Projeler alınırken bağlantı hatası oluştu.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router],
  );

  useEffect(() => {
    fetchProjects(false);
  }, [fetchProjects]);

  const handleSyncAll = async () => {
    if (syncingAll) return;
    setSyncingAll(true);
    try {
      const res = await fetch("/api/hq/projects/sync-all", { method: "POST" });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Toplu senkronizasyon başarısız.");
      }
      notify("ok", "Tüm proje repoları başarıyla senkronize edildi.");
      fetchProjects(false);
    } catch (err: any) {
      notify("err", err?.message || "Toplu senkronizasyon sırasında hata oluştu.");
    } finally {
      setSyncingAll(false);
    }
  };

  const handleSyncSingle = async (project: HqProject) => {
    const key = String(project.id);
    if (syncingIds[key]) return;
    setSyncingIds((p) => ({ ...p, [key]: true }));
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(key)}/sync`, {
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
      notify("ok", `"${project.name}" reposu senkronize edildi.`);
      fetchProjects(false);
    } catch (err: any) {
      notify("err", err?.message || "Senkronizasyon başarısız.");
    } finally {
      setSyncingIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleSaveAppUrl = async (project: HqProject) => {
    const key = String(project.id);
    if (savingUrlIds[key]) return;
    const nextUrl = (urlDrafts[key] ?? project.app_url ?? "").trim();
    setSavingUrlIds((p) => ({ ...p, [key]: true }));
    try {
      const res = await fetch(`/api/hq/projects/${encodeURIComponent(key)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ app_url: nextUrl }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Canlı URL güncellenemedi.");
      }
      setProjects((prev) =>
        prev.map((p) =>
          String(p.id) === key ? { ...p, app_url: nextUrl } : p,
        ),
      );
      notify("ok", `"${project.name}" canlı URL kaydedildi.`);
    } catch (err: any) {
      notify("err", err?.message || "URL kaydedilemedi.");
    } finally {
      setSavingUrlIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleUploadAsset = async (
    project: HqProject,
    file: File | undefined,
  ) => {
    if (!file) return;
    const key = String(project.id);
    if (uploadingAssetIds[key]) return;

    setUploadingAssetIds((p) => ({ ...p, [key]: true }));
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === "string" ? reader.result : "";
          const cleaned = result.replace(/^data:[^;]+;base64,/, "");
          if (!cleaned) {
            reject(new Error("Dosya base64 formatına çevrilemedi."));
            return;
          }
          resolve(cleaned);
        };
        reader.onerror = () => reject(new Error("Dosya okunamadı."));
        reader.readAsDataURL(file);
      });

      const res = await fetch(
        `/api/hq/projects/${encodeURIComponent(key)}/assets`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            base64,
          }),
        },
      );
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Medya dosyası yüklenemedi.");
      }
      setUploadedAssetNames((prev) => ({ ...prev, [key]: file.name }));
      notify("ok", `"${file.name}" dosyası "${project.name}" projesine yüklendi.`);
    } catch (err: any) {
      notify("err", err?.message || "Medya yükleme başarısız.");
    } finally {
      setUploadingAssetIds((p) => ({ ...p, [key]: false }));
    }
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const s = String(p.status || "active").toLowerCase();
      if (statusFilter === "active" && s !== "active") return false;
      if (statusFilter === "archived" && s !== "archived" && s !== "paused") return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.github_repo?.toLowerCase().includes(q) ||
        p.app_url?.toLowerCase().includes(q)
      );
    });
  }, [projects, statusFilter, search]);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 pb-24 md:pb-12">
      {/* Üst Başlık Çubuğu */}
      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0A0A0C]/90 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/hq"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 text-zinc-300 transition shrink-0"
              title="Komuta Kokpitine Dön"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-[#0A84FF] shrink-0" />
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  Holding Projeleri
                </h1>
              </div>
              <p className="text-[11px] text-zinc-500 hidden sm:block">
                Tüm Nexa ürünlerinin canlı durumu, repo hafızası ve video/içerik yönetimi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSyncAll}
              disabled={syncingAll}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-3.5 sm:px-4 min-h-[44px] sm:min-h-[38px] text-xs font-medium text-white transition disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingAll ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">
                {syncingAll ? "Senkronlanıyor..." : "Tüm Repoları Senkronla"}
              </span>
              <span className="sm:hidden">{syncingAll ? "..." : "Tümü"}</span>
            </button>

            <button
              type="button"
              onClick={() => fetchProjects(true)}
              disabled={refreshing}
              aria-label="Listeyi Yenile"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 text-zinc-300 transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-[#0A84FF]" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Toast Bildirimi */}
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

        {/* Hata Mesajı */}
        {error && (
          <div className="rounded-2xl border border-[#FF453A]/30 bg-[#FF453A]/10 px-5 py-4 text-xs text-[#FF453A] flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filtre & Arama Çubuğu */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#141417] p-1 self-start">
            {(
              [
                { id: "all", label: `Tümü (${projects.length})` },
                {
                  id: "active",
                  label: `Aktif (${
                    projects.filter((p) => String(p.status).toLowerCase() === "active").length
                  })`,
                },
                {
                  id: "archived",
                  label: `Arşiv / Duraklat (${
                    projects.filter((p) => String(p.status).toLowerCase() !== "active").length
                  })`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 min-h-[38px] rounded-lg text-xs font-medium transition tabular-nums cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-[#0A84FF] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Proje, kategori veya repo ara..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#141417] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
            />
          </div>
        </div>

        {/* Skeleton Yükleniyor */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-5 space-y-4 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-36 rounded-lg bg-white/[0.08]" />
                  <div className="h-5 w-16 rounded-full bg-white/[0.06]" />
                </div>
                <div className="space-y-2">
                  <div className="h-3.5 w-full rounded bg-white/[0.05]" />
                  <div className="h-3.5 w-2/3 rounded bg-white/[0.05]" />
                </div>
                <div className="h-10 w-full rounded-xl bg-white/[0.06]" />
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 py-16 text-center space-y-2">
            <FolderKanban className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-sm font-medium text-zinc-300">
              Seçili filtreye uygun proje bulunamadı.
            </p>
            <p className="text-xs text-zinc-500">
              Filtreyi değiştirin veya yeni bir ürün senkronize edin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProjects.map((project) => {
              const badge = getStatusBadge(project.status);
              const markets = extractMarketTags(project);
              const isSyncing = Boolean(syncingIds[String(project.id)]);
              const accent = project.accent_color || "#0A84FF";
              const shortSha = project.last_commit_sha
                ? project.last_commit_sha.slice(0, 7)
                : null;

              return (
                <div
                  key={String(project.id)}
                  className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 flex flex-col justify-between gap-4 hover:border-white/[0.15] transition"
                >
                  <div className="space-y-3.5">
                    {/* Kart Üst Başlık */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-3 w-3 rounded-full shrink-0 ring-4 ring-white/[0.04]"
                          style={{ backgroundColor: accent }}
                        />
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold text-white truncate">
                            {project.name}
                          </h2>
                          <p className="text-xs text-zinc-400 truncate">
                            {project.category || "B2B SaaS"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium shrink-0 ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    {/* Kısa Bilgi Satırları */}
                    <div className="space-y-2 text-xs text-zinc-400 rounded-xl border border-white/[0.06] bg-[#0A0A0C] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-zinc-300 truncate font-mono text-[11px]">
                          <GitBranch className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span className="truncate">{project.github_repo || "Repo bağlı değil"}</span>
                        </span>
                        {shortSha && (
                          <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-[#0A84FF] shrink-0">
                            {shortSha}
                          </code>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-zinc-500">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          Son Senkron
                        </span>
                        <span className="text-zinc-300 tabular-nums">
                          {formatDateTr(project.last_scanned_at)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-zinc-500 shrink-0">
                          <Globe className="w-3.5 h-3.5 shrink-0" />
                          Canlı URL
                        </span>
                        {project.app_url ? (
                          <a
                            href={project.app_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#0A84FF] hover:underline truncate max-w-[190px]"
                          >
                            <span className="truncate">
                              {project.app_url.replace(/^https?:\/\//, "")}
                            </span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-zinc-600">Tanımlanmamış</span>
                        )}
                      </div>
                    </div>

                    {/* Hızlı Canlı URL Düzenleme & Medya (PNG/MP4) Yükleme */}
                    <div className="space-y-2.5 rounded-xl border border-white/[0.06] bg-[#0A0A0C] p-3">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-zinc-400">
                          Canlı URL (app_url)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="url"
                            value={urlDrafts[String(project.id)] ?? project.app_url ?? ""}
                            onChange={(e) =>
                              setUrlDrafts((prev) => ({
                                ...prev,
                                [String(project.id)]: e.target.value,
                              }))
                            }
                            placeholder="https://urun.nxa.com.tr"
                            className="flex-1 min-w-0 rounded-lg border border-white/[0.08] bg-[#141417] px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:border-[#0A84FF] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={Boolean(savingUrlIds[String(project.id)])}
                            onClick={() => handleSaveAppUrl(project)}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0A84FF]/15 hover:bg-[#0A84FF]/25 border border-[#0A84FF]/30 px-2.5 py-1.5 text-[11px] font-medium text-[#0A84FF] transition disabled:opacity-40 cursor-pointer shrink-0"
                          >
                            {savingUrlIds[String(project.id)] ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                            <span>Kaydet</span>
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                        <label
                          className={`inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition cursor-pointer ${
                            uploadingAssetIds[String(project.id)]
                              ? "opacity-50 pointer-events-none"
                              : ""
                          }`}
                        >
                          {uploadingAssetIds[String(project.id)] ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0A84FF]" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-[#0A84FF]" />
                          )}
                          <span>
                            {uploadingAssetIds[String(project.id)]
                              ? "Yükleniyor..."
                              : "Ekran Görüntüsü / Video Yükle"}
                          </span>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,.mp4,image/png,image/jpeg,image/webp,video/mp4"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              handleUploadAsset(project, file);
                              e.target.value = "";
                            }}
                          />
                        </label>

                        {uploadedAssetNames[String(project.id)] && (
                          <span
                            className="inline-flex items-center gap-1 text-[10.5px] text-[#30D158] truncate max-w-[130px]"
                            title={uploadedAssetNames[String(project.id)]}
                          >
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {uploadedAssetNames[String(project.id)]}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dil / Pazar Rozetleri & İstatistikler */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {markets.length > 0 ? (
                          markets.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-white/[0.06] border border-white/[0.08] px-2.5 py-0.5 text-[10px] font-medium text-zinc-300"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-zinc-500">TR / tr</span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-zinc-400 tabular-nums">
                        <span className="inline-flex items-center gap-1" title="Üretilen İçerik">
                          <Film className="w-3.5 h-3.5 text-zinc-500" />
                          {project.stats?.contents_count ?? 0}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Toplam Lead">
                          <Users className="w-3.5 h-3.5 text-zinc-500" />
                          {project.stats?.leads_count ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Hızlı Aksiyonlar */}
                  <div className="pt-3 border-t border-white/[0.06] flex items-center gap-2">
                    <Link
                      href={`/hq/projects/${encodeURIComponent(String(project.id))}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 min-h-[44px] sm:min-h-[38px] text-xs font-medium text-white transition"
                    >
                      <span>Detay &amp; Düzenle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      disabled={isSyncing}
                      onClick={() => handleSyncSingle(project)}
                      title="Repo Senkronla (Brain Sync)"
                      aria-label={`${project.name} reposunu senkronla`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800 px-3.5 min-h-[44px] sm:min-h-[38px] text-xs font-medium text-zinc-200 transition disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      {isSyncing ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#0A84FF]" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[#0A84FF]" />
                      )}
                      <span className="hidden sm:inline">Senkronla</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
