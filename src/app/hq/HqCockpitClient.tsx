"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  RefreshCw,
  LogOut,
  TrendingUp,
  Users,
  CheckSquare,
  Lightbulb,
  GitPullRequest,
  Database,
  LifeBuoy,
  ExternalLink,
  Search,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  X,
  Cpu,
  HardDrive,
  FileCode2,
} from "lucide-react";
import type {
  HqDashboardResponse,
  HqTask,
  HqTaskStatus,
  HqProposal,
  HqProposalDecision,
} from "@/types/hq";

type TabId = "kanban" | "proposals" | "prs" | "repos" | "tickets";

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

function getPriorityBadgeClass(priority?: string): string {
  const p = String(priority || "").toLowerCase();
  if (p === "critical" || p === "p1") {
    return "border-red-500/40 bg-red-500/15 text-red-300";
  }
  if (p === "high" || p === "p2") {
    return "border-orange-500/40 bg-orange-500/15 text-orange-300";
  }
  if (p === "medium" || p === "p3") {
    return "border-sky-500/40 bg-sky-500/15 text-sky-300";
  }
  return "border-slate-700 bg-slate-800/80 text-slate-300";
}

function getDevopsBadge(status?: string) {
  const s = String(status || "unknown").toLowerCase();
  if (s === "healthy") {
    return {
      label: "SAĞLIKLI",
      dot: "bg-emerald-400",
      box: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    };
  }
  if (s === "warning") {
    return {
      label: "UYARI",
      dot: "bg-amber-400",
      box: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    };
  }
  if (s === "critical") {
    return {
      label: "KRİTİK",
      dot: "bg-red-500",
      box: "border-red-500/40 bg-red-500/10 text-red-300",
    };
  }
  return {
    label: "BİLİNMİYOR",
    dot: "bg-slate-400",
    box: "border-slate-700 bg-slate-800 text-slate-300",
  };
}

export function HqCockpitClient() {
  const router = useRouter();
  const [data, setData] = useState<HqDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>("kanban");
  const [actionMessage, setActionMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Filtreler
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [repoSearch, setRepoSearch] = useState("");
  const [busyTaskIds, setBusyTaskIds] = useState<Record<string, boolean>>({});
  const [busyProposalIds, setBusyProposalIds] = useState<Record<string, boolean>>({});

  const showNotice = (type: "ok" | "err", text: string) => {
    setActionMessage({ type, text });
    setTimeout(() => setActionMessage(null), 4000);
  };

  const fetchDashboard = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const res = await fetch("/api/hq/dashboard", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/hq/login");
          return;
        }
        const json: HqDashboardResponse = await res.json();
        setData(json);
      } catch (err) {
        console.error("[HQ Cockpit] Veri alınamadı:", err);
        showNotice("err", "Kokpit verileri alınırken bağlantı hatası oluştu.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router],
  );

  useEffect(() => {
    fetchDashboard(false);
  }, [fetchDashboard]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      fetchDashboard(false);
    }, 60_000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchDashboard]);

  const handleLogout = async () => {
    await fetch("/api/hq/logout", { method: "POST" });
    router.replace("/hq/login");
    router.refresh();
  };

  // Optimist Kanban Görev Durumu Güncelleme
  const handleTaskStatusChange = async (task: HqTask, nextStatus: HqTaskStatus) => {
    const taskKey = String(task.id);
    if (!data || busyTaskIds[taskKey]) return;

    const previousTasks = data.tasks;
    setBusyTaskIds((prev) => ({ ...prev, [taskKey]: true }));
    setData((prev) =>
      prev
        ? {
            ...prev,
            tasks: prev.tasks.map((t) =>
              String(t.id) === taskKey ? { ...t, status: nextStatus } : t,
            ),
          }
        : prev,
    );

    try {
      const res = await fetch(`/api/hq/tasks/${encodeURIComponent(taskKey)}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Görev güncellenemedi.");
      }
      showNotice("ok", `Görev durumu güncellendi: ${task.title}`);
    } catch (err: any) {
      // Geri al (Rollback)
      setData((prev) => (prev ? { ...prev, tasks: previousTasks } : prev));
      showNotice("err", err?.message || "Görev durumu güncellenemedi.");
    } finally {
      setBusyTaskIds((prev) => ({ ...prev, [taskKey]: false }));
    }
  };

  // Ar-Ge Öneri Karar İşlemi
  const handleProposalDecision = async (
    proposal: HqProposal,
    decision: HqProposalDecision,
  ) => {
    const key = String(proposal.id);
    if (!data || busyProposalIds[key]) return;

    const previousProposals = data.proposals;
    setBusyProposalIds((prev) => ({ ...prev, [key]: true }));
    setData((prev) =>
      prev
        ? {
            ...prev,
            proposals: prev.proposals.map((p) =>
              String(p.id) === key ? { ...p, status: decision } : p,
            ),
          }
        : prev,
    );

    try {
      const res = await fetch(`/api/hq/proposals/${encodeURIComponent(key)}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Karar iletilemedi.");
      }
      const labelMap: Record<HqProposalDecision, string> = {
        approved: "Onaylandı",
        deferred: "Ertelendi",
        rejected: "Reddedildi",
      };
      showNotice("ok", `"${proposal.title}" — ${labelMap[decision]}.`);
    } catch (err: any) {
      setData((prev) => (prev ? { ...prev, proposals: previousProposals } : prev));
      showNotice("err", err?.message || "Öneri kararı iletilemedi.");
    } finally {
      setBusyProposalIds((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Filtrelenmiş Görevler
  const departments = useMemo(() => {
    const set = new Set<string>();
    (data?.tasks || []).forEach((t) => t.source_dept && set.add(t.source_dept));
    return Array.from(set).sort();
  }, [data?.tasks]);

  const projects = useMemo(() => {
    const set = new Set<string>();
    (data?.tasks || []).forEach((t) => t.project_name && set.add(t.project_name));
    return Array.from(set).sort();
  }, [data?.tasks]);

  const filteredTasks = useMemo(() => {
    return (data?.tasks || []).filter((t) => {
      if (deptFilter !== "ALL" && t.source_dept !== deptFilter) return false;
      if (projectFilter !== "ALL" && t.project_name !== projectFilter) return false;
      return true;
    });
  }, [data?.tasks, deptFilter, projectFilter]);

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    if (!q) return data?.repos || [];
    return (data?.repos || []).filter(
      (r) =>
        r.repo_name?.toLowerCase().includes(q) ||
        r.repo_full_name?.toLowerCase().includes(q) ||
        r.primary_language?.toLowerCase().includes(q) ||
        r.architecture_summary?.toLowerCase().includes(q),
    );
  }, [data?.repos, repoSearch]);

  const ov = data?.overview;
  const netCash = ov ? Number(ov.monthly_income || 0) - Number(ov.monthly_expense || 0) : 0;
  const devops = getDevopsBadge(ov?.devops_status);
  const errorEntries = Object.entries(data?.errors || {});

  const tabs: { id: TabId; label: string; count: number; icon: React.ReactNode }[] = [
    {
      id: "kanban",
      label: "Kanban Görevler",
      count: data?.tasks?.length || 0,
      icon: <CheckSquare className="w-4 h-4" />,
    },
    {
      id: "proposals",
      label: "Ar-Ge & Fırsat Onayları",
      count: data?.proposals?.length || 0,
      icon: <Lightbulb className="w-4 h-4" />,
    },
    {
      id: "prs",
      label: "Otonom GitHub PR'ları",
      count: data?.prs?.length || 0,
      icon: <GitPullRequest className="w-4 h-4" />,
    },
    {
      id: "repos",
      label: "Repo Hafızası",
      count: data?.repos?.length || 0,
      icon: <Database className="w-4 h-4" />,
    },
    {
      id: "tickets",
      label: "Teknik Destek & SLA",
      count: data?.tickets?.length || 0,
      icon: <LifeBuoy className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B132B] text-slate-100">
      {/* ÜST KOMUTA ÇUBUĞU */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 border border-[#14B8A6]/50 bg-[#14B8A6]/10 flex items-center justify-center text-[#14B8A6] font-mono font-black text-sm">
              HQ
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-wider text-white">
                NEXA HOLDING — KOMUTA KOKPİTİ
              </h1>
              <p className="text-[11px] font-mono text-slate-400">
                12 Departman Merkezi Operasyon{" "}
                {data?.fetchedAt ? `• Son Güncelleme: ${formatDateTr(data.fetchedAt)}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Canlı DevOps Durum Rozeti */}
            <div
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] font-mono ${devops.box}`}
            >
              <span className={`h-2 w-2 rounded-full ${devops.dot} animate-pulse`} />
              <span className="font-bold">DEVOPS: {devops.label}</span>
              <span className="text-slate-400">|</span>
              <span className="inline-flex items-center gap-1">
                <Cpu className="w-3 h-3" /> RAM {ov ? `%${ov.ram_used_pct}` : "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <HardDrive className="w-3 h-3" /> DİSK {ov ? `%${ov.disk_used_pct}` : "—"}
              </span>
            </div>

            {/* 60 sn Otomatik Yenileme Anahtarı */}
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] font-mono transition cursor-pointer ${
                autoRefresh
                  ? "border-[#14B8A6]/50 bg-[#14B8A6]/15 text-[#14B8A6]"
                  : "border-slate-700 bg-slate-900 text-slate-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  autoRefresh ? "bg-[#14B8A6]" : "bg-slate-600"
                }`}
              />
              <span>60 sn Oto-Yenile: {autoRefresh ? "AÇIK" : "KAPALI"}</span>
            </button>

            {/* Manuel Yenile */}
            <button
              type="button"
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-mono text-white transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#14B8A6] ${refreshing ? "animate-spin" : ""}`} />
              <span>Yenile</span>
            </button>

            {/* Çıkış */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 text-xs font-mono text-red-300 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Aksiyon Bildirim Şeridi */}
        {actionMessage && (
          <div
            className={`border px-4 py-2.5 text-xs font-mono flex items-center justify-between ${
              actionMessage.type === "ok"
                ? "border-[#14B8A6]/50 bg-[#14B8A6]/15 text-teal-200"
                : "border-red-500/40 bg-red-500/15 text-red-200"
            }`}
          >
            <span>{actionMessage.text}</span>
            <button
              type="button"
              onClick={() => setActionMessage(null)}
              className="text-current opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Kısmi Servis Hata Uyarısı */}
        {errorEntries.length > 0 && (
          <div className="border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 space-y-1">
            <div className="flex items-center gap-2 font-mono font-bold uppercase">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Bazı VPS Servislerinden Yanıt Alınamadı ({errorEntries.length}/6)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-[11px] font-mono text-amber-300/90">
              {errorEntries.map(([key, msg]) => (
                <div key={key}>
                  • <strong>{key}:</strong> {msg}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ÜST KPI ŞERİDİ (6 KART) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {/* 1. Aktif MRR & Net Nakit */}
          <div className="border border-slate-800 bg-slate-950/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
              <span>Aktif MRR</span>
              <TrendingUp className="w-4 h-4 text-[#14B8A6]" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {ov ? formatTry(ov.active_mrr) : "—"}
            </div>
            <div className="text-[11px] font-mono">
              <span className="text-slate-400">Net Nakit: </span>
              <span className={netCash >= 0 ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                {ov ? formatTry(netCash) : "—"}
              </span>
            </div>
          </div>

          {/* 2. Satış & Müşteriler */}
          <div className="border border-slate-800 bg-slate-950/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
              <span>Satış & Müşteriler</span>
              <Users className="w-4 h-4 text-[#14B8A6]" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {ov ? `${ov.active_clients} Abone` : "—"}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              <span className="text-amber-400 font-bold">{ov?.hot_leads ?? 0} sıcak</span> /{" "}
              {ov?.total_leads ?? 0} toplam lead
            </div>
          </div>

          {/* 3. Açık Görevler */}
          <div className="border border-slate-800 bg-slate-950/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
              <span>Açık Görevler</span>
              <CheckSquare className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {ov ? ov.open_tasks : "—"}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Aktif Proje: {ov?.active_projects ?? 0}
            </div>
          </div>

          {/* 4. Bekleyen Ar-Ge Fırsatları */}
          <div className="border border-slate-800 bg-slate-950/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
              <span>Bekleyen Ar-Ge</span>
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-black font-mono text-amber-300">
              {ov ? ov.pending_rd : "—"}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Onay bekleyen fırsat
            </div>
          </div>

          {/* 5. Teknik Destek & Açık PR */}
          <div className="border border-slate-800 bg-slate-950/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
              <span>Destek & Açık PR</span>
              <GitPullRequest className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {ov ? `${ov.open_tickets} Bilet` : "—"}
            </div>
            <div className="text-[11px] font-mono text-[#14B8A6]">
              {ov?.open_prs ?? 0} açık otonom PR
            </div>
          </div>

          {/* 6. Kod & Öğrenme Hafızası */}
          <div className="border border-slate-800 bg-slate-950/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-slate-400">
              <span>Kod & Hafıza</span>
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {ov ? `${ov.synced_repos} Repo` : "—"}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              {ov?.total_lessons ?? 0} öğrenilmiş kural
            </div>
          </div>
        </section>

        {/* 5 SEKMELİ OPERASYON ALANI */}
        <section className="border border-slate-800 bg-slate-950/90">
          {/* Sekme Çubuğu */}
          <div className="flex flex-wrap border-b border-slate-800 bg-slate-950">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3.5 text-xs font-mono uppercase tracking-wider border-b-2 transition cursor-pointer ${
                    active
                      ? "border-[#14B8A6] text-[#14B8A6] bg-[#0B132B]/70 font-bold"
                      : "border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span className="px-1.5 py-0.5 text-[10px] bg-slate-900 border border-slate-800 text-slate-300">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sekme İçerikleri */}
          <div className="p-4 sm:p-6">
            {loading ? (
              <div className="py-20 text-center text-xs font-mono text-slate-400">
                Holding kokpit verileri VPS üzerinden yükleniyor...
              </div>
            ) : (
              <>
                {/* 1. KANBAN GÖREVLER */}
                {activeTab === "kanban" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-slate-800/80">
                      <select
                        value={deptFilter}
                        onChange={(e) => setDeptFilter(e.target.value)}
                        className="border border-slate-700 bg-[#0B132B] px-3 py-2 text-xs font-mono text-white focus:border-[#14B8A6] focus:outline-none"
                      >
                        <option value="ALL">Tüm Departmanlar</option>
                        {departments.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>

                      <select
                        value={projectFilter}
                        onChange={(e) => setProjectFilter(e.target.value)}
                        className="border border-slate-700 bg-[#0B132B] px-3 py-2 text-xs font-mono text-white focus:border-[#14B8A6] focus:outline-none"
                      >
                        <option value="ALL">Tüm Projeler</option>
                        {projects.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>

                      <span className="ml-auto text-xs font-mono text-slate-400">
                        Gösterilen: {filteredTasks.length} görev
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {(
                        [
                          { key: "todo", title: "YAPILACAK", accent: "border-t-slate-500" },
                          { key: "in_progress", title: "DEVAM EDİYOR", accent: "border-t-[#14B8A6]" },
                          { key: "done", title: "TAMAMLANDI", accent: "border-t-emerald-500" },
                        ] as { key: HqTaskStatus; title: string; accent: string }[]
                      ).map((col) => {
                        const colTasks = filteredTasks.filter((t) => t.status === col.key);
                        return (
                          <div
                            key={col.key}
                            className={`border border-slate-800 border-t-2 ${col.accent} bg-[#0B132B]/70 p-3.5 space-y-3`}
                          >
                            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                              <span className="text-xs font-mono font-bold tracking-wider text-white">
                                {col.title}
                              </span>
                              <span className="text-[11px] font-mono px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-300">
                                {colTasks.length}
                              </span>
                            </div>

                            {colTasks.length === 0 ? (
                              <div className="py-10 text-center text-xs font-mono text-slate-500">
                                Bu sütunda görev yok.
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {colTasks.map((task) => {
                                  const isBusy = Boolean(busyTaskIds[String(task.id)]);
                                  return (
                                    <div
                                      key={String(task.id)}
                                      className="border border-slate-800 bg-slate-950/90 p-3.5 space-y-2.5 hover:border-slate-700 transition"
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span
                                          className={`border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${getPriorityBadgeClass(
                                            task.priority,
                                          )}`}
                                        >
                                          {task.priority}
                                        </span>
                                        <span className="text-[10px] font-mono text-slate-400">
                                          {task.source_dept} &bull; {task.project_name}
                                        </span>
                                      </div>

                                      <h3 className="text-sm font-bold text-white leading-snug">
                                        {task.title}
                                      </h3>
                                      {task.description && (
                                        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                                          {task.description}
                                        </p>
                                      )}

                                      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[10px] font-mono text-slate-500">
                                          {formatDateTr(task.created_at)}
                                        </span>

                                        <div className="flex items-center gap-1.5">
                                          {col.key !== "todo" && (
                                            <button
                                              type="button"
                                              disabled={isBusy}
                                              onClick={() =>
                                                handleTaskStatusChange(
                                                  task,
                                                  col.key === "done" ? "in_progress" : "todo",
                                                )
                                              }
                                              className="inline-flex items-center gap-1 border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2 py-1 text-[10px] font-mono text-slate-300 disabled:opacity-40 cursor-pointer"
                                            >
                                              <ArrowLeft className="w-3 h-3" />
                                              <span>Geri Al</span>
                                            </button>
                                          )}

                                          {col.key === "todo" && (
                                            <button
                                              type="button"
                                              disabled={isBusy}
                                              onClick={() =>
                                                handleTaskStatusChange(task, "in_progress")
                                              }
                                              className="inline-flex items-center gap-1 border border-[#14B8A6]/40 bg-[#14B8A6]/15 hover:bg-[#14B8A6]/25 px-2.5 py-1 text-[10px] font-mono font-bold text-[#14B8A6] disabled:opacity-40 cursor-pointer"
                                            >
                                              <span>İlerlet</span>
                                              <ArrowRight className="w-3 h-3" />
                                            </button>
                                          )}

                                          {col.key === "in_progress" && (
                                            <button
                                              type="button"
                                              disabled={isBusy}
                                              onClick={() => handleTaskStatusChange(task, "done")}
                                              className="inline-flex items-center gap-1 border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-2.5 py-1 text-[10px] font-mono font-bold text-emerald-300 disabled:opacity-40 cursor-pointer"
                                            >
                                              <Check className="w-3 h-3" />
                                              <span>Tamamla</span>
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. AR-GE & FIRSAT ONAYLARI */}
                {activeTab === "proposals" && (
                  <div className="space-y-4">
                    {(data?.proposals || []).length === 0 ? (
                      <div className="py-16 text-center text-xs font-mono text-slate-500">
                        Henüz kayıtlı Ar-Ge veya fırsat önerisi bulunmuyor.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {(data?.proposals || []).map((prop) => {
                          const isPending = String(prop.status).toLowerCase() === "pending";
                          const isBusy = Boolean(busyProposalIds[String(prop.id)]);
                          return (
                            <div
                              key={String(prop.id)}
                              className="border border-slate-800 bg-[#0B132B]/70 p-5 flex flex-col justify-between gap-4"
                            >
                              <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="border border-[#14B8A6]/40 bg-[#14B8A6]/10 px-2 py-0.5 text-[10px] font-mono text-[#14B8A6]">
                                      {prop.category}
                                    </span>
                                    <span className="border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                                      {prop.target_project}
                                    </span>
                                  </div>
                                  <span
                                    className={`border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                      prop.status === "approved"
                                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                        : prop.status === "rejected"
                                          ? "border-red-500/40 bg-red-500/15 text-red-300"
                                          : prop.status === "deferred"
                                            ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                                            : "border-sky-500/40 bg-sky-500/15 text-sky-300"
                                    }`}
                                  >
                                    {prop.status}
                                  </span>
                                </div>

                                <h3 className="text-base font-bold text-white">{prop.title}</h3>

                                <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                  <p>
                                    <strong className="text-slate-200 font-mono">Fırsat Özeti: </strong>
                                    {prop.opportunity_summary}
                                  </p>
                                  <p>
                                    <strong className="text-slate-200 font-mono">Uygulama Planı: </strong>
                                    {prop.execution_plan}
                                  </p>
                                  <p className="border-l-2 border-[#14B8A6] pl-3 text-teal-200">
                                    <strong className="font-mono">Beklenen Ticari Etki: </strong>
                                    {prop.estimated_impact}
                                  </p>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                                <span className="text-[10px] font-mono text-slate-500">
                                  {formatDateTr(prop.created_at)}
                                </span>

                                {isPending && (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleProposalDecision(prop, "approved")}
                                      className="inline-flex items-center gap-1 border border-emerald-500/50 bg-emerald-500/20 hover:bg-emerald-500/30 px-3 py-1.5 text-xs font-mono font-bold text-emerald-300 disabled:opacity-40 cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Onayla</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleProposalDecision(prop, "deferred")}
                                      className="inline-flex items-center gap-1 border border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-1.5 text-xs font-mono font-bold text-amber-300 disabled:opacity-40 cursor-pointer"
                                    >
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>Ertele</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleProposalDecision(prop, "rejected")}
                                      className="inline-flex items-center gap-1 border border-red-500/50 bg-red-500/15 hover:bg-red-500/25 px-3 py-1.5 text-xs font-mono font-bold text-red-300 disabled:opacity-40 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Reddet</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. OTONOM GITHUB PR'LARI */}
                {activeTab === "prs" && (
                  <div className="space-y-3">
                    {(data?.prs || []).length === 0 ? (
                      <div className="py-16 text-center text-xs font-mono text-slate-500">
                        Henüz kayıtlı otonom Pull Request bulunmuyor.
                      </div>
                    ) : (
                      (data?.prs || []).map((pr) => {
                        const filesList = Array.isArray(pr.files_changed) ? pr.files_changed : [];
                        const filesCount = Array.isArray(pr.files_changed)
                          ? pr.files_changed.length
                          : Number(pr.files_changed || 0);
                        return (
                          <div
                            key={String(pr.id)}
                            className="border border-slate-800 bg-[#0B132B]/70 p-5 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                                  <span className="text-[#14B8A6] font-bold">
                                    {pr.repo_full_name}
                                  </span>
                                  <span className="text-slate-400">#{pr.pr_number}</span>
                                  <span className="border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                                    {pr.branch_name}
                                  </span>
                                  <span className="border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-300">
                                    {pr.status}
                                  </span>
                                </div>
                                <h3 className="text-base font-bold text-white">{pr.title}</h3>
                              </div>

                              {pr.pr_url && (
                                <a
                                  href={pr.pr_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 border border-[#14B8A6]/40 bg-[#14B8A6]/10 hover:bg-[#14B8A6]/20 px-3 py-1.5 text-xs font-mono font-bold text-[#14B8A6] transition shrink-0"
                                >
                                  <span>GitHub PR&apos;ını Aç</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>

                            {pr.summary && (
                              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                {pr.summary}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
                              <span className="inline-flex items-center gap-1 text-slate-200">
                                <FileCode2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                                {filesCount} değişen dosya
                              </span>
                              {pr.validation_notes && (
                                <span className="text-emerald-300">
                                  Doğrulama: {pr.validation_notes}
                                </span>
                              )}
                              <span className="ml-auto">{formatDateTr(pr.created_at)}</span>
                            </div>

                            {filesList.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {filesList.slice(0, 12).map((f) => (
                                  <code
                                    key={f}
                                    className="bg-slate-950 border border-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300"
                                  >
                                    {f}
                                  </code>
                                ))}
                                {filesList.length > 12 && (
                                  <span className="text-[10px] font-mono text-slate-500">
                                    +{filesList.length - 12} dosya daha
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* 4. REPO HAFIZASI (CODEBASE INDEX) */}
                {activeTab === "repos" && (
                  <div className="space-y-4">
                    <div className="relative max-w-md">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={repoSearch}
                        onChange={(e) => setRepoSearch(e.target.value)}
                        placeholder="Repo adı, dil veya mimari özet ara..."
                        className="w-full border border-slate-700 bg-[#0B132B] pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-slate-500 focus:border-[#14B8A6] focus:outline-none"
                      />
                    </div>

                    {filteredRepos.length === 0 ? (
                      <div className="py-16 text-center text-xs font-mono text-slate-500">
                        Aramayla eşleşen repo bulunamadı.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filteredRepos.map((repo) => (
                          <div
                            key={String(repo.id)}
                            className="border border-slate-800 bg-[#0B132B]/70 p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h3 className="text-sm font-bold text-white">
                                    {repo.repo_name}
                                  </h3>
                                  <p className="text-[11px] font-mono text-slate-500">
                                    {repo.repo_full_name}
                                  </p>
                                </div>
                                <span className="border border-[#14B8A6]/40 bg-[#14B8A6]/10 px-2 py-0.5 text-[10px] font-mono text-[#14B8A6] shrink-0">
                                  {repo.primary_language || "N/A"}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed">
                                {repo.architecture_summary || "Mimari özet henüz oluşturulmadı."}
                              </p>
                            </div>

                            <div className="pt-2.5 border-t border-slate-800 text-[10px] font-mono text-slate-400 space-y-1">
                              <div className="flex justify-between">
                                <span>Dosya Sayısı:</span>
                                <span className="text-white font-bold">{repo.file_count}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Son Tarama:</span>
                                <span>{formatDateTr(repo.last_scanned_at)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Son Denetim:</span>
                                <span>{formatDateTr(repo.last_audited_at)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. TEKNİK DESTEK & SLA */}
                {activeTab === "tickets" && (
                  <div className="overflow-x-auto">
                    {(data?.tickets || []).length === 0 ? (
                      <div className="py-16 text-center text-xs font-mono text-slate-500">
                        Açık veya kayıtlı teknik destek bileti bulunmuyor.
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-800 bg-[#0B132B] font-mono text-[11px] uppercase text-slate-400">
                          <tr>
                            <th className="py-3 px-4">Kod</th>
                            <th className="py-3 px-4">Öncelik</th>
                            <th className="py-3 px-4">Müşteri</th>
                            <th className="py-3 px-4">Proje</th>
                            <th className="py-3 px-4">Konu</th>
                            <th className="py-3 px-4">Durum</th>
                            <th className="py-3 px-4">SLA Bitiş</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80">
                          {(data?.tickets || []).map((t) => (
                            <tr key={String(t.id)} className="hover:bg-slate-900/50">
                              <td className="py-3 px-4 font-mono font-bold text-[#14B8A6] whitespace-nowrap">
                                {t.ticket_code}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span
                                  className={`border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${getPriorityBadgeClass(
                                    t.priority,
                                  )}`}
                                >
                                  {t.priority}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-white font-medium whitespace-nowrap">
                                {t.client_name}
                              </td>
                              <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                                {t.project_name}
                              </td>
                              <td className="py-3 px-4 text-slate-200 max-w-md">{t.subject}</td>
                              <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                                {t.status}
                              </td>
                              <td className="py-3 px-4 font-mono text-amber-300 whitespace-nowrap">
                                {formatDateTr(t.sla_due_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

