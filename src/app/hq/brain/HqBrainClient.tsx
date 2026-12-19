"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Brain,
  Clapperboard,
  Sparkles,
  Send,
  Mic,
  MicOff,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Bookmark,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  LayoutGrid,
  FolderKanban,
  Loader2,
  X,
  MessageSquare,
  ShieldCheck,
  Radio,
  Cpu,
  Wrench,
  Code2,
} from "lucide-react";
import type {
  HqBrainConversation,
  HqBrainProposal,
  HqBrainMemory,
  HqBrainSignal,
  HqBrainStateResponse,
  HqBrainChatResponse,
  HqBrainToolCall,
  HqBrainSideEffects,
} from "@/types/hq";

type MobileTab = "chat" | "proposals" | "signals" | "memories";
type RightTab = "proposals" | "signals" | "memories";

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

const QUICK_COMMANDS = [
  "Satış neden yavaş? Analiz et",
  "StokNet stack'ini incele",
  "Gece yurt dışı kampanya planla",
];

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

function getToolBadge(tool: string | HqBrainToolCall): { icon: string; label: string } {
  const name =
    typeof tool === "string"
      ? tool
      : tool?.name || tool?.tool || "tool";
  const lower = name.toLowerCase();
  if (lower.includes("search") || lower.includes("web")) {
    return { icon: "🔍", label: name };
  }
  if (lower.includes("inspect") || lower.includes("stack") || lower.includes("repo")) {
    return { icon: "🧩", label: name };
  }
  if (lower.includes("memory") || lower.includes("ceo") || lower.includes("lesson")) {
    return { icon: "🧠", label: name };
  }
  if (lower.includes("propose") || lower.includes("action") || lower.includes("plan")) {
    return { icon: "📋", label: name };
  }
  if (lower.includes("signal") || lower.includes("alert")) {
    return { icon: "📡", label: name };
  }
  return { icon: "⚙️", label: name };
}

function extractSideEffectBadges(
  sideEffects?: HqBrainSideEffects | string[] | null,
): string[] {
  if (!sideEffects) return [];
  if (Array.isArray(sideEffects)) {
    return sideEffects.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }
  const items: string[] = [];
  if (Array.isArray(sideEffects.summary)) {
    for (const s of sideEffects.summary) {
      if (typeof s === "string" && s.trim()) items.push(s.trim());
    }
  }
  const countOf = (val: unknown): number => {
    if (typeof val === "number") return val;
    if (Array.isArray(val)) return val.length;
    return 0;
  };
  const memCount = countOf(sideEffects.memories_added);
  const lessonCount = countOf(sideEffects.lessons_added);
  const propCount = countOf(sideEffects.proposals_created);
  const sigCount = countOf(sideEffects.signals_resolved);

  if (propCount > 0) items.push(`${propCount} yeni onay önerisi oluşturuldu`);
  if (memCount > 0) items.push(`${memCount} yeni CEO hafızası kaydedildi`);
  if (lessonCount > 0) items.push(`${lessonCount} yeni kurumsal ders eklendi`);
  if (sigCount > 0) items.push(`${sigCount} darboğaz sinyali güncellendi`);

  return items;
}

function getSeverityStyle(severity?: string | null): { cls: string; label: string } {
  const s = String(severity || "").toLowerCase();
  if (s === "critical" || s === "p1" || s === "urgent") {
    return {
      cls: "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/30",
      label: "Kritik",
    };
  }
  if (s === "high" || s === "p2" || s === "warning") {
    return {
      cls: "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30",
      label: "Yüksek",
    };
  }
  if (s === "medium" || s === "p3") {
    return {
      cls: "bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/30",
      label: "Orta",
    };
  }
  return {
    cls: "bg-white/[0.06] text-zinc-300 border-white/[0.1]",
    label: severity || "Düşük",
  };
}

function getMemoryCategoryStyle(cat?: string | null): { cls: string; label: string } {
  const c = String(cat || "").toLowerCase();
  if (c === "rule") {
    return { cls: "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/25", label: "Kural" };
  }
  if (c === "decision") {
    return { cls: "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/25", label: "Karar" };
  }
  if (c === "vision") {
    return { cls: "bg-[#BF5AF2]/15 text-[#BF5AF2] border-[#BF5AF2]/25", label: "Vizyon" };
  }
  if (c === "preference") {
    return { cls: "bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/25", label: "Tercih" };
  }
  return { cls: "bg-white/[0.06] text-zinc-300 border-white/[0.1]", label: cat || "Not" };
}

function getProposalStatusBadge(status?: string | null): { cls: string; label: string } {
  const s = String(status || "").toLowerCase();
  if (s === "approved") {
    return { cls: "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/30", label: "Onaylandı" };
  }
  if (s === "rejected") {
    return { cls: "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/30", label: "Reddedildi" };
  }
  return { cls: "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30", label: "Onay Bekliyor" };
}

/** Lightweight safe Markdown renderer for chat bubbles */
function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-white/[0.08] text-[#64D2FF] font-mono text-[12px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0A84FF] underline underline-offset-2 hover:text-[#409CFF]"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function MarkdownMessage({ text }: { text: string }) {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed text-zinc-200 break-words">
      {segments.map((seg, sIdx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={sIdx}
              className="rounded-xl bg-black/60 border border-white/[0.08] p-3 overflow-x-auto text-[12px] font-mono text-zinc-300"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = seg.split("\n");
        return (
          <div key={sIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              if (trimmed.startsWith("### ")) {
                return (
                  <h4 key={lIdx} className="text-[13.5px] font-semibold text-white pt-1">
                    {renderInlineMarkdown(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith("## ")) {
                return (
                  <h3 key={lIdx} className="text-[14.5px] font-semibold text-white pt-1.5">
                    {renderInlineMarkdown(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith("# ")) {
                return (
                  <h2 key={lIdx} className="text-[15.5px] font-semibold text-white pt-1.5">
                    {renderInlineMarkdown(trimmed.slice(2))}
                  </h2>
                );
              }
              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#0A84FF] mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0A84FF] shrink-0" />
                    <span>{renderInlineMarkdown(trimmed.slice(2))}</span>
                  </div>
                );
              }
              const orderedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
              if (orderedMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-zinc-400 font-medium tabular-nums shrink-0">
                      {orderedMatch[1]}.
                    </span>
                    <span>{renderInlineMarkdown(orderedMatch[2])}</span>
                  </div>
                );
              }

              return <p key={lIdx}>{renderInlineMarkdown(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function HqBrainClient() {
  const router = useRouter();
  const [conversations, setConversations] = useState<HqBrainConversation[]>([]);
  const [proposals, setProposals] = useState<HqBrainProposal[]>([]);
  const [memories, setMemories] = useState<HqBrainMemory[]>([]);
  const [signals, setSignals] = useState<HqBrainSignal[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Navigation tabs
  const [mobileTab, setMobileTab] = useState<MobileTab>("chat");
  const [rightTab, setRightTab] = useState<RightTab>("proposals");

  // Chat state
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Web Speech API
  const [speechSupported, setSpeechSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  // Chief Strategist modal
  const [strategizeOpen, setStrategizeOpen] = useState(false);
  const [strategizeFocus, setStrategizeFocus] = useState("");
  const [strategizing, setStrategizing] = useState(false);

  // Proposal actions
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const [decidingId, setDecidingId] = useState<string | null>(null);
  const [expandedPayloadIds, setExpandedPayloadIds] = useState<Record<string, boolean>>({});

  // Memory deletion
  const [deletingMemoryId, setDeletingMemoryId] = useState<string | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }, []);

  // Detect Web Speech API support on client only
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

  const fetchState = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/hq/brain/state?session_id=default", {
          cache: "no-store",
        });
        if (res.status === 401) {
          router.replace("/hq/login");
          return;
        }
        const json = (await res.json()) as HqBrainStateResponse & { error?: string };
        if (!res.ok || !json.ok) {
          throw new Error(json.error || "Nexa Brain verileri alınamadı.");
        }
        setConversations(Array.isArray(json.conversations) ? json.conversations : []);
        setProposals(Array.isArray(json.proposals) ? json.proposals : []);
        setMemories(Array.isArray(json.memories) ? json.memories : []);
        setSignals(Array.isArray(json.signals) ? json.signals : []);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Bağlantı hatası.";
        setError(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router],
  );

  useEffect(() => {
    fetchState(false);
  }, [fetchState]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations.length, sending]);

  const sortedProposals = useMemo(() => {
    return [...proposals].sort((a, b) => {
      const aPending = String(a.status || "").toLowerCase() === "pending" ? 0 : 1;
      const bPending = String(b.status || "").toLowerCase() === "pending" ? 0 : 1;
      if (aPending !== bPending) return aPending - bPending;
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });
  }, [proposals]);

  const pendingProposalsCount = useMemo(
    () => proposals.filter((p) => String(p.status || "").toLowerCase() === "pending").length,
    [proposals],
  );

  const openSignalsCount = useMemo(
    () =>
      signals.filter((s) => {
        const st = String(s.status || "open").toLowerCase();
        return st === "open" || st === "active" || st === "new";
      }).length,
    [signals],
  );

  const totalBadgeCount = pendingProposalsCount + openSignalsCount;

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
        setInput((prev) => (prev.trim() ? `${prev.trim()} ${clean}` : clean));
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const sendMessage = useCallback(
    async (customMessage?: string) => {
      const text = (customMessage ?? input).trim();
      if (!text || sending) return;

      if (!customMessage) setInput("");
      setSending(true);

      const optimisticUser: HqBrainConversation = {
        id: `temp-user-${Date.now()}`,
        role: "user",
        content: text,
        created_at: new Date().toISOString(),
      };
      setConversations((prev) => [...prev, optimisticUser]);

      try {
        const res = await fetch("/api/hq/brain/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, session_id: "default" }),
        });
        if (res.status === 401) {
          router.replace("/hq/login");
          return;
        }
        const json = (await res.json()) as HqBrainChatResponse & { error?: string };
        if (!res.ok || !json.ok) {
          throw new Error(json.error || "Nexa Brain yanıt veremedi.");
        }

        const assistantMsg: HqBrainConversation = {
          id: `temp-assistant-${Date.now()}`,
          role: "assistant",
          content: json.reply || "",
          model: json.model || null,
          used_tools: json.used_tools || json.tool_calls || [],
          side_effects: json.side_effects || null,
          created_at: new Date().toISOString(),
        };
        setConversations((prev) => [...prev, assistantMsg]);

        const effects = extractSideEffectBadges(json.side_effects);
        if (effects.length > 0) {
          showToast("ok", effects.join(" • "));
          await fetchState(true);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Mesaj gönderilemedi.";
        showToast("err", msg);
      } finally {
        setSending(false);
      }
    },
    [input, sending, router, showToast, fetchState],
  );

  const handleStrategize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (strategizing) return;
    setStrategizing(true);
    try {
      const res = await fetch("/api/hq/brain/strategize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus: strategizeFocus.trim() }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = (await res.json()) as HqBrainChatResponse & { error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Baş Stratejist çalıştırılamadı.");
      }

      setStrategizeOpen(false);
      setStrategizeFocus("");
      await fetchState(true);
      setRightTab("proposals");
      setMobileTab("proposals");
      showToast(
        "ok",
        "Baş Stratejist analizi tamamlandı. Yeni öneriler Onaylar sekmesinde listelendi.",
      );
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Stratejist hatası.");
    } finally {
      setStrategizing(false);
    }
  };

  const handleProposalDecision = async (
    proposalId: string | number,
    decision: "approved" | "rejected",
  ) => {
    const key = String(proposalId);
    setDecidingId(key);
    const note = (decisionNotes[key] || "").trim();

    try {
      const res = await fetch(
        `/api/hq/brain/proposals/${encodeURIComponent(key)}/decide`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, note }),
        },
      );
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        proposal?: HqBrainProposal;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Karar işlenemedi.");
      }

      setProposals((prev) =>
        prev.map((p) =>
          String(p.id) === key
            ? {
                ...p,
                ...(json.proposal || {}),
                status: decision,
                decision_note: note || p.decision_note,
              }
            : p,
        ),
      );
      showToast(
        "ok",
        decision === "approved"
          ? "Onaylandı ve sisteme işlendi."
          : "Reddedildi, CEO hafızasına kural olarak eklendi.",
      );
      await fetchState(true);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Karar hatası.");
    } finally {
      setDecidingId(null);
    }
  };

  const handleSolveSignalWithBrain = async (signal: HqBrainSignal) => {
    const dept = signal.dept || "Genel";
    const project = signal.project_name || "Holding";
    const prompt = `Şu darboğaz sinyalini incele ve somut çözüm öner: [${dept}] [${project}] - ${signal.message}`;
    setMobileTab("chat");
    await sendMessage(prompt);
  };

  const handleDeleteMemory = async (memoryId: string | number) => {
    const key = String(memoryId);
    setDeletingMemoryId(key);
    try {
      const res = await fetch(
        `/api/hq/brain/memory/${encodeURIComponent(key)}`,
        { method: "DELETE" },
      );
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Hafıza kaydı silinemedi.");
      }
      setMemories((prev) => prev.filter((m) => String(m.id) !== key));
      showToast("ok", "Hafıza kaydı silindi.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Silme hatası.");
    } finally {
      setDeletingMemoryId(null);
    }
  };

  const renderProposalsPanel = () => {
    if (loading) {
      return (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 rounded-2xl bg-zinc-900/75 border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      );
    }

    if (sortedProposals.length === 0) {
      return (
        <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-8 text-center space-y-2">
          <ShieldCheck className="w-7 h-7 text-zinc-500 mx-auto" />
          <p className="text-sm font-medium text-zinc-200">Henüz onay önerisi yok</p>
          <p className="text-xs text-zinc-500">
            Baş Stratejist&apos;i çalıştırarak veya Brain ile konuşarak aksiyon önerileri üretebilirsiniz.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-3.5">
        {sortedProposals.map((p) => {
          const key = String(p.id);
          const isPending = String(p.status || "").toLowerCase() === "pending";
          const stBadge = getProposalStatusBadge(p.status);
          const isExpanded = !!expandedPayloadIds[key];
          const isBusy = decidingId === key;

          const prosCons = p.pros_cons;
          const prosList =
            prosCons && typeof prosCons === "object"
              ? Array.isArray(prosCons.pros)
                ? prosCons.pros
                : prosCons.pros
                  ? [prosCons.pros]
                  : []
              : [];
          const consList =
            prosCons && typeof prosCons === "object"
              ? Array.isArray(prosCons.cons)
                ? prosCons.cons
                : prosCons.cons
                  ? [prosCons.cons]
                  : []
              : [];

          return (
            <div
              key={key}
              className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${stBadge.cls}`}
                    >
                      {stBadge.label}
                    </span>
                    {p.kind && (
                      <span className="inline-flex items-center rounded-full border border-[#0A84FF]/25 bg-[#0A84FF]/10 px-2 py-0.5 text-[10px] font-medium text-[#0A84FF]">
                        {p.kind}
                      </span>
                    )}
                    {p.dept && (
                      <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300">
                        {p.dept}
                      </span>
                    )}
                    {p.project_name && (
                      <span className="text-[11px] text-zinc-400 truncate">
                        • {p.project_name}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-white leading-snug">
                    {p.title}
                  </h3>
                </div>
                <span className="text-[10px] text-zinc-500 tabular-nums shrink-0">
                  {formatDateTr(p.created_at)}
                </span>
              </div>

              {p.summary && (
                <p className="text-xs leading-relaxed text-zinc-300">{p.summary}</p>
              )}

              {/* Artılar & Eksiler */}
              {prosCons && (
                <div className="rounded-xl border border-white/[0.08] bg-black/40 p-3 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Artılar &amp; Eksiler
                  </div>
                  {typeof prosCons === "string" ? (
                    <p className="text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
                      {prosCons}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {prosList.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-medium text-[#30D158]">
                            + Artılar
                          </div>
                          <ul className="space-y-1 text-zinc-300">
                            {prosList.map((item, i) => (
                              <li key={i} className="leading-snug">
                                • {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {consList.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-medium text-[#FF9F0A]">
                            − Eksiler / Riskler
                          </div>
                          <ul className="space-y-1 text-zinc-300">
                            {consList.map((item, i) => (
                              <li key={i} className="leading-snug">
                                • {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Collapsible action_payload JSON */}
              {p.action_payload != null && (
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPayloadIds((prev) => ({
                        ...prev,
                        [key]: !prev[key],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Aksiyon Yükü (JSON)</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {isExpanded && (
                    <pre className="mt-2 rounded-xl bg-black/60 border border-white/[0.08] p-3 text-[11px] font-mono text-zinc-300 overflow-x-auto max-h-56">
                      {typeof p.action_payload === "string"
                        ? p.action_payload
                        : JSON.stringify(p.action_payload, null, 2)}
                    </pre>
                  )}
                </div>
              )}

              {/* Pending Actions */}
              {isPending ? (
                <div className="pt-2 border-t border-white/[0.06] space-y-2.5">
                  <input
                    type="text"
                    value={decisionNotes[key] || ""}
                    onChange={(e) =>
                      setDecisionNotes((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    placeholder="Opsiyonel CEO notu (kural / yönlendirme)..."
                    className="w-full rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0A84FF]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleProposalDecision(p.id, "approved")}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#30D158]/15 hover:bg-[#30D158]/25 border border-[#30D158]/30 text-[#30D158] text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Onayla ve Uygula</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleProposalDecision(p.id, "rejected")}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 border border-[#FF453A]/30 text-[#FF453A] text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>Reddet &amp; Öğret</span>
                    </button>
                  </div>
                </div>
              ) : (
                p.decision_note && (
                  <div className="pt-2 border-t border-white/[0.06] text-[11px] text-zinc-400">
                    <strong className="text-zinc-300">CEO Notu:</strong> {p.decision_note}
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderSignalsPanel = () => {
    if (loading) {
      return (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl bg-zinc-900/75 border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      );
    }

    if (signals.length === 0) {
      return (
        <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-8 text-center space-y-2">
          <Radio className="w-7 h-7 text-zinc-500 mx-auto" />
          <p className="text-sm font-medium text-zinc-200">Açık darboğaz sinyali yok</p>
          <p className="text-xs text-zinc-500">
            Departman ajanları bir risk veya tıkanıklık tespit ettiğinde burada belirecek.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {signals.map((s) => {
          const sev = getSeverityStyle(s.severity);
          const statusLower = String(s.status || "open").toLowerCase();
          const isOpen =
            statusLower === "open" || statusLower === "active" || statusLower === "new";

          return (
            <div
              key={String(s.id)}
              className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${sev.cls}`}
                  >
                    {sev.label}
                  </span>
                  {s.dept && (
                    <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300">
                      {s.dept}
                    </span>
                  )}
                  {s.project_name && (
                    <span className="text-[11px] font-medium text-zinc-200">
                      {s.project_name}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-zinc-500 tabular-nums shrink-0">
                  {formatDateTr(s.created_at)}
                </span>
              </div>

              {s.signal_type && (
                <div className="text-[11px] font-mono text-zinc-400">
                  {s.signal_type}
                </div>
              )}

              <p className="text-xs leading-relaxed text-zinc-200">{s.message}</p>

              {isOpen && (
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => handleSolveSignalWithBrain(s)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 rounded-xl bg-[#0A84FF]/15 hover:bg-[#0A84FF]/25 border border-[#0A84FF]/30 text-[#0A84FF] text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>Brain ile Çöz</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderMemoriesPanel = () => {
    if (loading) {
      return (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 rounded-2xl bg-zinc-900/75 border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      );
    }

    if (memories.length === 0) {
      return (
        <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-8 text-center space-y-2">
          <Bookmark className="w-7 h-7 text-zinc-500 mx-auto" />
          <p className="text-sm font-medium text-zinc-200">CEO hafızası henüz boş</p>
          <p className="text-xs text-zinc-500">
            Sohbette verdiğiniz kurallar, tercihler ve stratejik kararlar burada kalıcı olarak saklanır.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2.5">
        {memories.map((m) => {
          const key = String(m.id);
          const cat = getMemoryCategoryStyle(m.category);
          const text = m.content || m.memory_text || m.title || "";
          const deleting = deletingMemoryId === key;

          return (
            <div
              key={key}
              className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${cat.cls}`}
                  >
                    {cat.label}
                  </span>
                  {m.importance != null && (
                    <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300 tabular-nums">
                      Önem: {m.importance}
                    </span>
                  )}
                  <span className="text-[10px] text-zinc-500 tabular-nums">
                    {formatDateTr(m.created_at)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => handleDeleteMemory(m.id)}
                  aria-label="Hafıza kaydını sil"
                  className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-xl text-zinc-500 hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition disabled:opacity-50 cursor-pointer"
                >
                  {deleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-zinc-200 whitespace-pre-line">
                {text}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 flex flex-col overflow-x-hidden">
      {/* ÜST KOMUTA ÇUBUĞU */}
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
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#0A84FF] to-[#5E5CE6] flex items-center justify-center text-white shrink-0">
                <Brain className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-[15px] sm:text-base font-semibold tracking-tight text-white truncate">
                    Nexa Brain
                  </h1>
                  {totalBadgeCount > 0 && (
                    <span className="hidden sm:inline-flex items-center rounded-full bg-[#FF9F0A]/15 border border-[#FF9F0A]/30 px-2 py-0.5 text-[10px] font-semibold text-[#FF9F0A] tabular-nums">
                      {totalBadgeCount} aksiyon
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-500 hidden sm:block truncate">
                  Jarvis Komuta &amp; Strateji Merkezi
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/hq/videos"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition"
            >
              <Clapperboard className="w-3.5 h-3.5 text-[#FF375F]" />
              <span>Stüdyo</span>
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
              onClick={() => setStrategizeOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 rounded-xl bg-[#0A84FF] hover:bg-[#0071E3] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Baş Stratejist&apos;i Çalıştır</span>
              <span className="sm:hidden">Stratejist</span>
            </button>

            <button
              type="button"
              onClick={() => fetchState(true)}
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

        {/* MOBİL 4 SEKMELİ ÜST ÇUBUK (< lg) */}
        <div className="lg:hidden border-t border-white/[0.06] px-3 py-2 bg-[#0A0A0C]">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#141417] p-1 border border-white/[0.06]">
            {(
              [
                { id: "chat", label: "Sohbet", badge: 0 },
                { id: "proposals", label: "Onaylar", badge: pendingProposalsCount },
                { id: "signals", label: "Darboğaz", badge: openSignalsCount },
                { id: "memories", label: "Hafıza", badge: memories.length },
              ] as { id: MobileTab; label: string; badge: number }[]
            ).map((tab) => {
              const active = mobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMobileTab(tab.id)}
                  className={`flex items-center justify-center gap-1 min-h-[38px] rounded-lg text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#0A84FF] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                  {tab.badge > 0 && (
                    <span
                      className={`text-[10px] tabular-nums px-1.5 py-0.2 rounded-full ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white/[0.08] text-zinc-300"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* TOAST & HATA */}
      {(toast || error) && (
        <div className="max-w-[1520px] w-full mx-auto px-3.5 sm:px-6 pt-3 space-y-2">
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
                onClick={() => fetchState(false)}
                className="underline font-medium shrink-0 cursor-pointer"
              >
                Tekrar Dene
              </button>
            </div>
          )}
        </div>
      )}

      {/* ANA 2 KOLONLU İÇERİK (Masaüstü: Sol Sohbet + Sağ Sekmeli Panel, Mobil: Aktif Sekme) */}
      <main className="flex-1 max-w-[1520px] w-full mx-auto px-3.5 sm:px-6 py-4 pb-24 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0">
        {/* SOL KOLON: SOHBET & SESLİ KOMUT */}
        <section
          className={`lg:col-span-7 xl:col-span-7 flex flex-col rounded-2xl border border-white/[0.08] bg-[#141417]/80 backdrop-blur-xl overflow-hidden min-h-[calc(100vh-14.5rem)] lg:h-[calc(100vh-7rem)] ${
            mobileTab === "chat" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Sohbet Başlığı */}
          <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between bg-black/30">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#0A84FF]" />
              <span className="text-xs font-semibold text-white">
                Jarvis Komuta Hattı
              </span>
            </div>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {conversations.length} mesaj
            </span>
          </div>

          {/* Mesaj Akışı */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-2.5 text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-[#0A84FF]" />
                <span className="text-xs">Nexa Brain hafızası yükleniyor...</span>
              </div>
            ) : conversations.length === 0 ? (
              <div className="py-12 text-center max-w-md mx-auto space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-[#0A84FF]/15 border border-[#0A84FF]/30 flex items-center justify-center text-[#0A84FF] mx-auto">
                  <Brain className="w-6 h-6" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  Nexa Brain Hazır
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Tüm projeler, satış metrikleri, kod tabanları ve ajan sinyalleri üzerinde analiz yapabilir, yeni strateji önerileri üretebilir ve CEO hafızasına kalıcı kurallar ekleyebilirsiniz.
                </p>
              </div>
            ) : (
              conversations.map((msg, idx) => {
                const isUser = String(msg.role).toLowerCase() === "user";
                const text = msg.content || msg.message || "";
                const tools = msg.used_tools || msg.tool_calls || [];
                const effects = extractSideEffectBadges(msg.side_effects);

                return (
                  <div
                    key={String(msg.id ?? idx)}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 ${
                        isUser
                          ? "bg-[#0A84FF] text-white rounded-br-md"
                          : "bg-zinc-900/90 border border-white/[0.08] text-zinc-100 rounded-bl-md"
                      }`}
                    >
                      {isUser ? (
                        <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap">
                          {text}
                        </p>
                      ) : (
                        <MarkdownMessage text={text} />
                      )}
                    </div>

                    {/* Kullanılan Araç Rozetleri */}
                    {!isUser && Array.isArray(tools) && tools.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 max-w-[90%]">
                        {tools.map((t, tIdx) => {
                          const badge = getToolBadge(t);
                          return (
                            <span
                              key={tIdx}
                              className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-mono text-zinc-300"
                            >
                              <span>{badge.icon}</span>
                              <span>{badge.label}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Yan Etkiler Bandı (Hafıza / Ders / Öneri) */}
                    {!isUser && effects.length > 0 && (
                      <div className="mt-2 rounded-xl border border-[#30D158]/25 bg-[#30D158]/10 px-3 py-1.5 text-[11px] text-[#30D158] flex flex-wrap items-center gap-2 max-w-[90%]">
                        <Wrench className="w-3.5 h-3.5 shrink-0" />
                        <span>{effects.join(" • ")}</span>
                      </div>
                    )}

                    <div className="mt-1 flex items-center gap-2 text-[10px] text-zinc-500 px-1 tabular-nums">
                      <span>{formatDateTr(msg.created_at)}</span>
                      {!isUser && msg.model && (
                        <span className="inline-flex items-center gap-1 text-zinc-600">
                          <Cpu className="w-2.5 h-2.5" />
                          {msg.model}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-md bg-zinc-900/90 border border-white/[0.08] px-4 py-3 flex items-center gap-2 text-xs text-zinc-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0A84FF]" />
                  <span>Nexa Brain düşünüyor ve araçları çalıştırıyor...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Hızlı Komut Çipleri + Giriş Çubuğu */}
          <div className="border-t border-white/[0.08] bg-black/40 p-3 space-y-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => setInput(cmd)}
                  className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-[11px] text-zinc-300 transition cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-end gap-2"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Nexa Brain'e komut ver veya soru sor..."
                className="flex-1 resize-none rounded-xl border border-white/[0.1] bg-[#141417] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0A84FF] min-h-[44px] max-h-32"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-label={listening ? "Dinlemeyi durdur" : "Sesli komut"}
                  className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border transition cursor-pointer shrink-0 ${
                    listening
                      ? "border-[#FF453A]/50 bg-[#FF453A]/20 text-[#FF453A] animate-pulse"
                      : "border-white/[0.1] bg-[#141417] text-zinc-300 hover:text-white hover:bg-zinc-800"
                  }`}
                >
                  {listening ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>
              )}

              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Gönder"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-4 rounded-xl bg-[#0A84FF] hover:bg-[#0071E3] text-white text-xs font-semibold transition disabled:opacity-40 cursor-pointer shrink-0"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </section>

        {/* SAĞ KOLON (Masaüstü: Sekmeli Panel | Mobil: Seçili Sekme) */}
        <section
          className={`lg:col-span-5 xl:col-span-5 flex flex-col min-h-0 lg:h-[calc(100vh-7rem)] ${
            mobileTab !== "chat" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Masaüstü Sağ Sekme Çubuğu */}
          <div className="hidden lg:grid grid-cols-3 gap-1 rounded-2xl bg-[#141417] p-1 border border-white/[0.08] mb-3.5 shrink-0">
            {(
              [
                { id: "proposals", label: "Onaylar", badge: pendingProposalsCount },
                { id: "signals", label: "Darboğazlar", badge: openSignalsCount },
                { id: "memories", label: "Hafıza", badge: memories.length },
              ] as { id: RightTab; label: string; badge: number }[]
            ).map((tab) => {
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRightTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#0A84FF] text-white"
                      : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge > 0 && (
                    <span
                      className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-full ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white/[0.08] text-zinc-300"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Panel İçeriği */}
          <div className="flex-1 overflow-y-auto pr-0.5 space-y-3">
            {/* Masaüstünde rightTab, mobilde mobileTab belirler */}
            <div className="hidden lg:block">
              {rightTab === "proposals" && renderProposalsPanel()}
              {rightTab === "signals" && renderSignalsPanel()}
              {rightTab === "memories" && renderMemoriesPanel()}
            </div>
            <div className="lg:hidden">
              {mobileTab === "proposals" && renderProposalsPanel()}
              {mobileTab === "signals" && renderSignalsPanel()}
              {mobileTab === "memories" && renderMemoriesPanel()}
            </div>
          </div>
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
            className="relative flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-[#0A84FF]"
          >
            <span className="relative">
              <Brain className="w-5 h-5" />
              {totalBadgeCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF453A] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {totalBadgeCount}
                </span>
              )}
            </span>
            <span className="text-[10px] font-semibold leading-none">Brain</span>
          </Link>

          <Link
            href="/hq/videos"
            className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl text-zinc-500 hover:text-zinc-200 transition"
          >
            <Clapperboard className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">Stüdyo</span>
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

      {/* BAŞ STRATEJİST MODALI */}
      {strategizeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => !strategizing && setStrategizeOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#141417] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-[#0A84FF]/15 text-[#0A84FF] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Baş Stratejist&apos;i Çalıştır
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    Holding geneli derin analiz ve onay önerisi üretimi
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={strategizing}
                onClick={() => setStrategizeOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStrategize} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Odak Konusu (Opsiyonel)
                </label>
                <textarea
                  rows={3}
                  value={strategizeFocus}
                  onChange={(e) => setStrategizeFocus(e.target.value)}
                  placeholder="Örn: Q2 yurt dışı B2B lead dönüşümünü artırma, StokNet fiyatlandırma revizyonu..."
                  className="w-full rounded-xl border border-white/[0.1] bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0A84FF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={strategizing}
                  onClick={() => setStrategizeOpen(false)}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={strategizing}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer"
                >
                  {strategizing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Analiz Ediliyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Stratejiyi Üret</span>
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
