"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Film,
  Clapperboard,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  Download,
  Copy,
  Check,
  Mic,
  MicOff,
  Wand2,
  Loader2,
  X,
  AlertTriangle,
  Play,
  Layers,
  Brain,
  FolderKanban,
  LayoutGrid,
  History,
  Plus,
} from "lucide-react";
import type {
  HqProject,
  HqVideoItem,
  HqVideoTimelineScene,
  HqRenderedVideoResult,
  HqVideoReviseResponse,
} from "@/types/hq";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}
interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

interface RevisionRecord {
  previousVideo: HqVideoItem;
  revisedVideo: HqVideoItem;
  changesSummary: string[];
  learnedRule: string | null;
}

const THEMES = [
  { id: "dark_tech", label: "Dark Tech" },
  { id: "bold_editorial", label: "Bold Editorial" },
  { id: "cinematic_broll", label: "Cinematic B-Roll" },
];

const LANGS = [
  { id: "tr", label: "Türkçe (TR)" },
  { id: "en", label: "English (EN)" },
  { id: "ar", label: "العربية (AR)" },
  { id: "de", label: "Deutsch (DE)" },
];

const QUICK_REVISIONS = [
  "Metni daha kısa ve vurucu yap",
  "2. sahneyi çıkar, yerine Önce/Sonra ekle",
  "ProductShowcase odağını değiştir, callout metinle çakışmasın",
  "Sesi ve tempoyu daha enerjik yap",
];

function extractRenderId(url?: string | null, explicitId?: string | null): string | null {
  if (explicitId && /^reel-[a-zA-Z0-9_-]+$/.test(explicitId.trim())) {
    return explicitId.trim();
  }
  if (!url) return null;
  const filesMatch = url.match(/\/files\/(reel-[a-zA-Z0-9_-]+)\.mp4/i);
  if (filesMatch?.[1]) return filesMatch[1];
  const fallbackMatch = url.match(/(reel-[a-zA-Z0-9_-]+)/i);
  return fallbackMatch?.[1] || null;
}

function formatDateTr(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeChangesSummary(val?: string | string[] | null): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.map((s) => String(s).trim()).filter(Boolean);
  }
  return String(val)
    .split(/\n+/)
    .map((s) => s.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export default function HqVideosClient() {
  const router = useRouter();

  const [videos, setVideos] = useState<HqVideoItem[]>([]);
  const [sessionVideos, setSessionVideos] = useState<HqVideoItem[]>([]);
  const [projects, setProjects] = useState<HqProject[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [selectedVideo, setSelectedVideo] = useState<HqVideoItem | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Comparison state (after revision)
  const [revisionMap, setRevisionMap] = useState<Record<string, RevisionRecord>>({});
  const [compareMode, setCompareMode] = useState<"revised" | "previous">("revised");

  // New Video Generate modal
  const [createOpen, setCreateOpen] = useState(false);
  const [genProjectId, setGenProjectId] = useState("");
  const [genTheme, setGenTheme] = useState("dark_tech");
  const [genLang, setGenLang] = useState("tr");
  const [genHeadline, setGenHeadline] = useState("");
  const [generating, setGenerating] = useState(false);

  // Revision state
  const [feedback, setFeedback] = useState("");
  const [revising, setRevising] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Speech recognition
  const [speechSupported, setSpeechSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 5500);
  }, []);

  // Elapsed timer for 15-35s render operations
  useEffect(() => {
    if (!generating && !revising) {
      setElapsedSec(0);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [generating, revising]);

  // Detect Web Speech API on client
  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    if (w.SpeechRecognition || w.webkitSpeechRecognition) {
      setSpeechSupported(true);
    }
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const fetchData = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const [videosRes, projectsRes] = await Promise.all([
          fetch("/api/hq/videos", { cache: "no-store" }),
          fetch("/api/hq/projects", { cache: "no-store" }),
        ]);

        if (videosRes.status === 401 || projectsRes.status === 401) {
          router.replace("/hq/login");
          return;
        }

        const videosJson = await videosRes.json();
        const projectsJson = await projectsRes.json();

        if (!videosRes.ok || !videosJson.ok) {
          throw new Error(videosJson.error || "Video kütüphanesi alınamadı.");
        }

        const fetchedVideos: HqVideoItem[] = Array.isArray(videosJson.videos)
          ? videosJson.videos.map((v: HqVideoItem) => ({
              ...v,
              render_id: extractRenderId(v.video_url, v.render_id),
            }))
          : [];

        const fetchedProjects: HqProject[] = Array.isArray(projectsJson?.projects)
          ? projectsJson.projects
          : [];

        setVideos(fetchedVideos);
        setProjects(fetchedProjects);

        const activeProjs = fetchedProjects.filter(
          (p) => String(p.status || "").toLowerCase() === "active",
        );
        const defaultProj = activeProjs[0] || fetchedProjects[0];
        if (defaultProj && !genProjectId) {
          setGenProjectId(String(defaultProj.id));
        }

        setSelectedVideo((prev) => prev || fetchedVideos[0] || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Bağlantı hatası.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router, genProjectId],
  );

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  const activeProjects = useMemo(() => {
    const active = projects.filter(
      (p) => String(p.status || "").toLowerCase() === "active",
    );
    return active.length > 0 ? active : projects;
  }, [projects]);

  // Merge session-created/revised videos on top, deduplicating by video_url or id
  const allVideos = useMemo(() => {
    const seen = new Set<string>();
    const combined: (HqVideoItem & { _sessionTag?: "new" | "revised" })[] = [];

    for (const sv of sessionVideos) {
      const key = sv.video_url || String(sv.id);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push({
          ...sv,
          _sessionTag: revisionMap[String(sv.id)] ? "revised" : "new",
        });
      }
    }
    for (const v of videos) {
      const key = v.video_url || String(v.id);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(v);
      }
    }
    return combined;
  }, [sessionVideos, videos, revisionMap]);

  const activeRevision = selectedVideo ? revisionMap[String(selectedVideo.id)] : undefined;
  const displayedVideo: HqVideoItem | null = activeRevision
    ? compareMode === "previous"
      ? activeRevision.previousVideo
      : activeRevision.revisedVideo
    : selectedVideo;

  const activeRenderId = useMemo(
    () => extractRenderId(displayedVideo?.video_url, displayedVideo?.render_id),
    [displayedVideo],
  );

  const toggleVoiceInput = () => {
    if (!speechSupported) return;
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = "tr-TR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript || "";
      }
      const clean = transcript.trim();
      if (clean) {
        setFeedback((prev) => (prev.trim() ? `${prev.trim()} ${clean}` : clean));
      }
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const handleGenerateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genProjectId || generating) return;
    setGenerating(true);

    try {
      const res = await fetch(
        `/api/hq/projects/${encodeURIComponent(genProjectId)}/render-video`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            theme: genTheme,
            lang: genLang,
            headline: genHeadline.trim() || undefined,
          }),
        },
      );

      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }

      const json = (await res.json()) as {
        ok?: boolean;
        queued?: boolean;
        message?: string;
        data?: { queued?: boolean; message?: string };
        video?: HqRenderedVideoResult | null;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Video üretilemedi.");
      }

      if (json.queued || json.data?.queued || !json.video?.public_video_url) {
        const proj = projects.find((p) => String(p.id) === genProjectId);
        setCreateOpen(false);
        setGenHeadline("");
        showToast(
          "ok",
          json.data?.message ||
            json.message ||
            (proj?.name || "Proje") + " videosu arka planda üretiliyor (~45 sn içinde kütüphaneye eklenecek).",
        );
        return;
      }

      const proj = projects.find((p) => String(p.id) === genProjectId);
      const url = json.video.public_video_url;
      const renderId = extractRenderId(url, json.video.id);

      const newItem: HqVideoItem = {
        id: renderId || `session-${Date.now()}`,
        render_id: renderId,
        project_name: proj?.name || "Proje",
        format_type: "Reels",
        theme: json.video.theme || genTheme,
        language: json.video.lang || genLang,
        status: "ready",
        caption: genHeadline.trim() || `${proj?.name || "Ürün"} tanıtım videosu`,
        video_url: url,
        duration_sec: json.video.duration_sec ?? null,
        timeline: Array.isArray(json.video.timeline) ? json.video.timeline : null,
        created_at: new Date().toISOString(),
      };

      setSessionVideos((prev) => [newItem, ...prev]);
      setSelectedVideo(newItem);
      setCompareMode("revised");
      setCreateOpen(false);
      setGenHeadline("");
      showToast("ok", "Yeni tanıtım videosu üretildi ve oynatıcıya yüklendi.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Video üretim hatası.");
    } finally {
      setGenerating(false);
    }
  };

  const handleReviseVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayedVideo || !activeRenderId || !feedback.trim() || revising) return;

    setRevising(true);
    try {
      const res = await fetch("/api/hq/videos/revise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          render_id: activeRenderId,
          feedback: feedback.trim(),
          project_name: displayedVideo.project_name,
        }),
      });

      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }

      const json = (await res.json()) as HqVideoReviseResponse & { error?: string };
      if (!res.ok || !json.ok || !json.video?.public_video_url) {
        throw new Error(json.error || "Revizyon başarısız oldu.");
      }

      const newUrl = json.video.public_video_url;
      const newRenderId = extractRenderId(newUrl, json.video.id);
      const revisedItem: HqVideoItem = {
        id: newRenderId || `rev-${Date.now()}`,
        render_id: newRenderId,
        project_name: displayedVideo.project_name,
        format_type: displayedVideo.format_type || "Reels",
        theme: json.video.theme || displayedVideo.theme,
        language: json.video.lang || displayedVideo.language,
        status: "revised",
        caption: `Revizyon: ${feedback.trim()}`,
        video_url: newUrl,
        duration_sec: json.video.duration_sec ?? null,
        timeline: Array.isArray(json.video.timeline)
          ? json.video.timeline
          : displayedVideo.timeline ?? null,
        created_at: new Date().toISOString(),
      };

      const record: RevisionRecord = {
        previousVideo: displayedVideo,
        revisedVideo: revisedItem,
        changesSummary: normalizeChangesSummary(json.changes_summary),
        learnedRule: json.learned_rule?.trim() || null,
      };

      setRevisionMap((prev) => ({
        ...prev,
        [String(revisedItem.id)]: record,
      }));
      setSessionVideos((prev) => [revisedItem, ...prev]);
      setSelectedVideo(revisedItem);
      setCompareMode("revised");
      setFeedback("");
      showToast("ok", "Sahne revizyonu tamamlandı! Önceki ve yeni versiyonu karşılaştırabilirsiniz.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Revizyon hatası.");
    } finally {
      setRevising(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!displayedVideo?.video_url) return;
    try {
      await navigator.clipboard.writeText(displayedVideo.video_url);
      setCopiedUrl(true);
      showToast("ok", "Video bağlantısı panoya kopyalandı.");
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      showToast("err", "Bağlantı kopyalanamadı.");
    }
  };

  const timelineScenes: HqVideoTimelineScene[] = Array.isArray(displayedVideo?.timeline)
    ? displayedVideo.timeline
    : [];

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 flex flex-col overflow-x-hidden">
      {/* ÜST BAR */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0A0A0C]/90 backdrop-blur-xl">
        <div className="max-w-[1520px] mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/hq"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 sm:px-2.5 sm:py-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 text-zinc-300 transition"
              title="Komuta Kokpitine Dön"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden md:inline ml-1.5 text-xs font-medium">Kokpit</span>
            </Link>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#FF375F] to-[#BF5AF2] flex items-center justify-center text-white shrink-0">
                <Clapperboard className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[15px] sm:text-base font-semibold tracking-tight text-white truncate">
                  Video Stüdyosu
                </h1>
                <p className="text-[11px] text-zinc-500 hidden sm:block truncate">
                  Reels Üretimi &amp; Tek Cümleyle Sahne Revizyonu
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/hq/brain"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition"
            >
              <Brain className="w-3.5 h-3.5 text-[#0A84FF]" />
              <span>Nexa Brain</span>
            </Link>

            <Link
              href="/hq/projects"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Projeler</span>
            </Link>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              disabled={generating}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 rounded-xl bg-[#0A84FF] hover:bg-[#0071E3] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Video Üret</span>
            </button>

            <button
              type="button"
              onClick={() => fetchData(true)}
              disabled={refreshing}
              aria-label="Yenile"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 sm:px-2.5 sm:py-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 text-zinc-300 transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin text-[#0A84FF]" : ""}`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* TOAST, HATA & CANLI RENDER İLERLEME ÇUBUĞU */}
      {(toast || error || generating || revising) && (
        <div className="max-w-[1520px] w-full mx-auto px-3.5 sm:px-6 pt-3 space-y-2">
          {(generating || revising) && (
            <div className="rounded-2xl border border-[#0A84FF]/30 bg-[#0A84FF]/10 px-4 py-3 text-xs text-[#64D2FF] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Loader2 className="w-4 h-4 animate-spin text-[#0A84FF] shrink-0" />
                <div>
                  <span className="font-semibold text-white">
                    {revising
                      ? "Sahne revize ediliyor ve yeniden render alınıyor..."
                      : "Yeni tanıtım videosu render ediliyor..."}
                  </span>
                  <span className="block sm:inline sm:ml-2 text-zinc-300">
                    Bu işlem genellikle 15–35 saniye sürer.
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#0A84FF] shrink-0">
                {elapsedSec}sn
              </span>
            </div>
          )}

          {toast && (
            <div
              className={`rounded-2xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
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
            <div className="rounded-2xl border border-[#FF9F0A]/30 bg-[#FF9F0A]/10 px-4 py-3 text-xs text-[#FF9F0A] flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </span>
              <button
                type="button"
                onClick={() => fetchData(false)}
                className="underline font-medium shrink-0 cursor-pointer"
              >
                Tekrar Dene
              </button>
            </div>
          )}
        </div>
      )}

      {/* ANA 2 KOLONLU İÇERİK */}
      <main className="flex-1 max-w-[1520px] w-full mx-auto px-3.5 sm:px-6 py-4 pb-24 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* SOL KOLON: VİDEO KÜTÜPHANESİ */}
        <section className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-white/[0.08] bg-[#141417]/80 backdrop-blur-xl overflow-hidden flex flex-col lg:max-h-[calc(100vh-7rem)]">
          <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between bg-black/30">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-[#FF375F]" />
              <span className="text-xs font-semibold text-white">
                Video Kütüphanesi
              </span>
            </div>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {allVideos.length} video
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-24 rounded-xl bg-zinc-900/75 border border-white/[0.06] animate-pulse"
                  />
                ))}
              </div>
            ) : allVideos.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-3">
                <Clapperboard className="w-8 h-8 text-zinc-600 mx-auto" />
                <p className="text-sm font-medium text-zinc-200">
                  Henüz üretilmiş video yok
                </p>
                <p className="text-xs text-zinc-500">
                  Sağ üstteki &ldquo;Yeni Video Üret&rdquo; butonu ile ilk tanıtım Reels videonuzu oluşturabilirsiniz.
                </p>
              </div>
            ) : (
              allVideos.map((v) => {
                const isSelected =
                  selectedVideo &&
                  (selectedVideo.video_url === v.video_url ||
                    String(selectedVideo.id) === String(v.id));
                const rId = extractRenderId(v.video_url, v.render_id);

                return (
                  <button
                    key={`${v.id}-${v.video_url || ""}`}
                    type="button"
                    onClick={() => {
                      setSelectedVideo(v);
                      setCompareMode("revised");
                    }}
                    className={`w-full text-left rounded-xl border p-3.5 transition space-y-2 cursor-pointer ${
                      isSelected
                        ? "border-[#0A84FF]/60 bg-[#0A84FF]/10"
                        : "border-white/[0.07] bg-black/30 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="inline-flex items-center rounded-full bg-white/[0.08] px-2 py-0.5 text-[10.5px] font-semibold text-white truncate max-w-[150px]">
                          {v.project_name}
                        </span>
                        {v._sessionTag === "revised" && (
                          <span className="inline-flex items-center rounded-full bg-[#30D158]/20 border border-[#30D158]/30 px-2 py-0.5 text-[10px] font-semibold text-[#30D158]">
                            Revize
                          </span>
                        )}
                        {v._sessionTag === "new" && (
                          <span className="inline-flex items-center rounded-full bg-[#0A84FF]/20 border border-[#0A84FF]/30 px-2 py-0.5 text-[10px] font-semibold text-[#0A84FF]">
                            Yeni
                          </span>
                        )}
                        {v.language && (
                          <span className="inline-flex items-center rounded-full border border-white/[0.08] px-1.5 py-0.5 text-[10px] uppercase text-zinc-400">
                            {v.language}
                          </span>
                        )}
                        {v.theme && (
                          <span className="inline-flex items-center rounded-full border border-white/[0.08] px-1.5 py-0.5 text-[10px] text-zinc-400">
                            {v.theme}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500 tabular-nums shrink-0">
                        {formatDateTr(v.created_at)}
                      </span>
                    </div>

                    {v.caption && (
                      <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                        {v.caption}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[10.5px] text-zinc-500">
                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <Play className="w-3 h-3 text-[#0A84FF]" />
                        {isSelected ? "Şu an oynatılıyor" : "Oynatıcıda aç"}
                      </span>
                      {rId && (
                        <span className="font-mono text-[10px] text-zinc-500 truncate max-w-[140px]">
                          {rId}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* SAĞ KOLON: AKTİF OYNATICI + KARŞILAŞTIRMA + TEK CÜMLE REVİZYON */}
        <section className="lg:col-span-7 xl:col-span-8 space-y-5">
          {!displayedVideo ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-12 text-center space-y-3">
              <Play className="w-9 h-9 text-zinc-600 mx-auto" />
              <p className="text-sm font-medium text-zinc-200">
                İzlemek veya revize etmek için soldan bir video seçin
              </p>
              <p className="text-xs text-zinc-500">
                Veya üstteki &ldquo;Yeni Video Üret&rdquo; butonu ile anında yeni bir Reels oluşturun.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* 9:16 DİKEY REELS OYNATICI */}
              <div className="xl:col-span-5 rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-3.5">
                {/* Önceki / Yeni Versiyon Karşılaştırma Toggle */}
                {activeRevision && (
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/50 p-1 border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setCompareMode("revised")}
                      className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        compareMode === "revised"
                          ? "bg-[#30D158] text-black"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Revize Edilmiş (Yeni)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompareMode("previous")}
                      className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1 ${
                        compareMode === "previous"
                          ? "bg-white/15 text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>Önceki Versiyon</span>
                    </button>
                  </div>
                )}

                {/* 9:16 Video Çerçevesi */}
                <div className="relative mx-auto w-full max-w-[320px] aspect-[9/16] rounded-2xl overflow-hidden bg-black border border-white/[0.08] shadow-2xl">
                  {displayedVideo.video_url ? (
                    <video
                      key={displayedVideo.video_url}
                      src={displayedVideo.video_url}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500 p-4 text-center">
                      Video URL bulunamadı.
                    </div>
                  )}
                </div>

                {/* İndir & Link Kopyala */}
                <div className="grid grid-cols-2 gap-2">
                  {displayedVideo.video_url && (
                    <a
                      href={displayedVideo.video_url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-200 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>İndir</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    disabled={!displayedVideo.video_url}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-200 transition disabled:opacity-40 cursor-pointer"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#30D158]" />
                        <span className="text-[#30D158]">Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Linki Kopyala</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Sahne Zaman Çizelgesi (timeline) */}
                {timelineScenes.length > 0 && (
                  <div className="pt-2 border-t border-white/[0.08] space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                      <Layers className="w-3.5 h-3.5 text-[#0A84FF]" />
                      <span>Sahne Zaman Çizelgesi ({timelineScenes.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {timelineScenes.map((scene, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-white/[0.08] bg-black/40 px-2.5 py-1.5 text-[11px] space-y-0.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#0A84FF] font-mono text-[10px]">
                              #{idx + 1}
                            </span>
                            {scene.type && (
                              <span className="font-semibold text-zinc-200">
                                {scene.type}
                              </span>
                            )}
                            {scene.badge && (
                              <span className="rounded-md bg-white/[0.08] px-1.5 py-0.2 text-[9.5px] text-zinc-300">
                                {scene.badge}
                              </span>
                            )}
                          </div>
                          {scene.title && (
                            <div className="text-[10.5px] text-zinc-400 line-clamp-1">
                              {scene.title}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* SAĞ PANEL: VİDEO DETAY + REVİZYON ÖZETİ + TEK CÜMLE REVİZYON */}
              <div className="xl:col-span-7 space-y-4">
                {/* Video Meta Kartı */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#0A84FF]/15 border border-[#0A84FF]/30 px-2.5 py-0.5 text-xs font-semibold text-[#0A84FF]">
                        {displayedVideo.project_name}
                      </span>
                      {displayedVideo.theme && (
                        <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-300">
                          {displayedVideo.theme}
                        </span>
                      )}
                      {displayedVideo.language && (
                        <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] uppercase text-zinc-300">
                          {displayedVideo.language}
                        </span>
                      )}
                      {displayedVideo.duration_sec != null && (
                        <span className="text-[11px] text-zinc-400 tabular-nums">
                          • {displayedVideo.duration_sec}sn
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                      {formatDateTr(displayedVideo.created_at)}
                    </span>
                  </div>

                  {displayedVideo.caption && (
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {displayedVideo.caption}
                    </p>
                  )}

                  {activeRenderId && (
                    <div className="text-[11px] font-mono text-zinc-500">
                      Render ID: <span className="text-zinc-300">{activeRenderId}</span>
                    </div>
                  )}
                </div>

                {/* Revizyon Sonucu: Neler Değişti & Öğrenilen Kural */}
                {activeRevision && (
                  <div className="rounded-2xl border border-[#30D158]/25 bg-[#30D158]/[0.07] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#30D158]">
                      <Sparkles className="w-4 h-4" />
                      <span>Son Revizyon Özeti</span>
                    </div>

                    {activeRevision.changesSummary.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-[11px] font-semibold text-zinc-300">
                          Neler Değişti:
                        </div>
                        <ul className="space-y-1 text-xs text-zinc-200">
                          {activeRevision.changesSummary.map((item, idx) => (
                            <li key={idx} className="leading-relaxed">
                              • {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {activeRevision.learnedRule && (
                      <div className="rounded-xl border border-[#0A84FF]/25 bg-black/40 p-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64D2FF]">
                          <Brain className="w-3.5 h-3.5" />
                          <span>Beynin Öğrendiği Kalıcı Kural</span>
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed">
                          {activeRevision.learnedRule}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* TEK CÜMLEYLE SAHNE REVİZYON PANELİ */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                        <Wand2 className="w-4 h-4 text-[#BF5AF2]" />
                        <span>Tek Cümleyle Sahne Revizyonu</span>
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Değişmesini istediğiniz sahneyi yazın veya sesle söyleyin; sadece ilgili sahneler yeniden render edilsin.
                      </p>
                    </div>
                  </div>

                  {!activeRenderId ? (
                    <div className="rounded-xl border border-[#FF9F0A]/25 bg-[#FF9F0A]/10 p-3.5 text-xs text-[#FF9F0A]">
                      Bu video kaydında geçerli bir <code className="font-mono">reel-...</code> render ID bulunamadığı için sahne revizyonu pasif. Yeni üretilen veya <code className="font-mono">reel-...</code> ID&apos;li bir video seçin.
                    </div>
                  ) : (
                    <>
                      {/* Hızlı Revizyon Çipleri */}
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_REVISIONS.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => setFeedback(chip)}
                            className="rounded-full border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-[11px] text-zinc-300 transition text-left cursor-pointer"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>

                      <form onSubmit={handleReviseVideo} className="space-y-3">
                        <div className="relative">
                          <textarea
                            rows={3}
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Örn: 2. sahnedeki başlığı kısalt, son CTA ekranına ücretsiz demo vurgusu ekle..."
                            disabled={revising}
                            className="w-full rounded-xl border border-white/[0.1] bg-black/40 px-3.5 py-3 pr-12 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0A84FF] disabled:opacity-50"
                          />
                          {speechSupported && (
                            <button
                              type="button"
                              onClick={toggleVoiceInput}
                              disabled={revising}
                              aria-label={listening ? "Dinlemeyi durdur" : "Sesli revizyon"}
                              className={`absolute right-2.5 bottom-2.5 inline-flex items-center justify-center w-9 h-9 rounded-xl border transition cursor-pointer ${
                                listening
                                  ? "border-[#FF453A]/50 bg-[#FF453A]/20 text-[#FF453A] animate-pulse"
                                  : "border-white/[0.1] bg-[#141417] text-zinc-300 hover:text-white"
                              }`}
                            >
                              {listening ? (
                                <MicOff className="w-4 h-4" />
                              ) : (
                                <Mic className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={revising || !feedback.trim()}
                          className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-gradient-to-r from-[#0A84FF] to-[#BF5AF2] hover:opacity-95 text-white text-xs sm:text-sm font-semibold transition disabled:opacity-40 cursor-pointer"
                        >
                          {revising ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Revize Ediliyor ({elapsedSec}sn)...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-4 h-4" />
                              <span>Revize Et ve Yeniden Render Al</span>
                            </>
                          )}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* MOBİL ALT NAVİGASYON BARI (< lg) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-xl bg-[#0A0A0C]/90 border-t border-white/[0.08] pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-4 px-2 pt-1 pb-1.5">
          <Link
            href="/hq"
            className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-zinc-500 hover:text-zinc-200 transition"
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">Kokpit</span>
          </Link>

          <Link
            href="/hq/brain"
            className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-zinc-500 hover:text-zinc-200 transition"
          >
            <Brain className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">Brain</span>
          </Link>

          <Link
            href="/hq/videos"
            className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-[#0A84FF]"
          >
            <Clapperboard className="w-5 h-5" />
            <span className="text-[10px] font-semibold leading-none">Stüdyo</span>
          </Link>

          <Link
            href="/hq/projects"
            className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-zinc-500 hover:text-zinc-200 transition"
          >
            <FolderKanban className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">Projeler</span>
          </Link>
        </div>
      </nav>

      {/* YENİ VİDEO ÜRET MODALI */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => !generating && setCreateOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#141417] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-[#0A84FF]/15 text-[#0A84FF] flex items-center justify-center">
                  <Clapperboard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Yeni Tanıtım Videosu Üret
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    Ortalama render süresi 15–35 saniyedir
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={generating}
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateVideo} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Proje</label>
                <select
                  value={genProjectId}
                  onChange={(e) => setGenProjectId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/[0.1] bg-black/50 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#0A84FF]"
                >
                  {activeProjects.length === 0 ? (
                    <option value="">Proje bulunamadı</option>
                  ) : (
                    activeProjects.map((p) => (
                      <option key={String(p.id)} value={String(p.id)}>
                        {p.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Tema</label>
                  <select
                    value={genTheme}
                    onChange={(e) => setGenTheme(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-black/50 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#0A84FF]"
                  >
                    {THEMES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Dil</label>
                  <select
                    value={genLang}
                    onChange={(e) => setGenLang(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-black/50 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#0A84FF]"
                  >
                    {LANGS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Opsiyonel Başlık (Headline)
                </label>
                <input
                  type="text"
                  value={genHeadline}
                  onChange={(e) => setGenHeadline(e.target.value)}
                  placeholder="Örn: Şantiyede Hakediş Kaçaklarını Sıfırlayın"
                  className="w-full rounded-xl border border-white/[0.1] bg-black/50 px-3 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0A84FF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={generating || !genProjectId}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Render ({elapsedSec}sn)...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Videoyu Üret</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
