"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  Brain,
  Clapperboard,
  FolderKanban,
  CheckSquare,
  Mail,
  GitPullRequest,
  Lightbulb,
  FolderGit2,
  Sparkles,
  RefreshCw,
  LogOut,
  Menu,
  X,
  Search,
  ExternalLink,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  Send,
  Play,
  Terminal,
  BookOpen,
  LifeBuoy,
  Inbox,
  FileCode2,
  Loader2,
  Cpu,
  HardDrive,
  Workflow,
  Wallet,
  GitMerge,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Phone,
  MessageCircle,
} from "lucide-react";
import {
  HqAutomationsView,
  HqFinanceMediaView,
  HqQuickCommandExtras,
} from "./HqV25Panels";
import { HqPushButton } from "./HqPushButton";
import type {
  HqDashboardResponse,
  HqTask,
  HqTaskStatus,
  HqProposal,
  HqProposalDecision,
  HqEmail,
  HqJobType,
  HqRepo,
  HqPr,
  HqSkill,
  HqAutomationWorkflow,
} from "@/types/hq";

type ViewId =
  | "overview"
  | "kanban"
  | "mail"
  | "jobs"
  | "proposals"
  | "repos"
  | "automations"
  | "finance"
  | "skills";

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

function parseLeadPhone(raw?: string | null): {
  display: string;
  isMobile: boolean;
  waUrl?: string;
  telUrl?: string;
} | null {
  if (!raw || !raw.trim()) return null;
  const display = raw.trim();
  const digits = display.replace(/[\s()\-+.]/g, "").replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("05")) {
    const waDigits = `90${digits.slice(1)}`;
    return {
      display,
      isMobile: true,
      waUrl: `https://wa.me/${waDigits}`,
    };
  }
  if (digits.startsWith("905")) {
    return {
      display,
      isMobile: true,
      waUrl: `https://wa.me/${digits}`,
    };
  }

  return {
    display,
    isMobile: false,
    telUrl: `tel:${digits.startsWith("90") ? `+${digits}` : digits}`,
  };
}

function getPriorityStyle(priority?: string): string {
  const p = String(priority || "").toLowerCase();
  if (p === "critical" || p === "p1") {
    return "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/25";
  }
  if (p === "high" || p === "p2") {
    return "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/25";
  }
  if (p === "medium" || p === "p3") {
    return "bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/25";
  }
  return "bg-white/[0.06] text-zinc-300 border-white/[0.08]";
}

function getJobStatusStyle(status?: string): { cls: string; label: string } {
  const s = String(status || "").toLowerCase();
  if (s === "done" || s === "completed" || s === "success") {
    return { cls: "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/25", label: "Tamamlandı" };
  }
  if (s === "running" || s === "in_progress") {
    return { cls: "bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/25", label: "Çalışıyor" };
  }
  if (s === "failed" || s === "error") {
    return { cls: "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/25", label: "Hata" };
  }
  return { cls: "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/25", label: "Bekliyor" };
}

function getDevopsMeta(status?: string) {
  const s = String(status || "").toLowerCase();
  if (s === "healthy") {
    return { dot: "bg-[#30D158]", text: "text-[#30D158]", label: "Sağlıklı" };
  }
  if (s === "warning") {
    return { dot: "bg-[#FF9F0A]", text: "text-[#FF9F0A]", label: "Uyarı" };
  }
  if (s === "critical") {
    return { dot: "bg-[#FF453A]", text: "text-[#FF453A]", label: "Kritik" };
  }
  return { dot: "bg-zinc-500", text: "text-zinc-400", label: "Bilinmiyor" };
}

function isRepoLinked(repo: HqRepo): boolean {
  if (typeof repo.is_linked === "boolean") return repo.is_linked;
  if (typeof repo.is_hidden_product === "boolean") return !repo.is_hidden_product;
  return Boolean(repo.project_name || repo.linked_project);
}

function isSkillActive(status?: string): boolean {
  const s = String(status || "").toLowerCase();
  return s === "active" || s === "installed" || s === "verified" || s === "aktif";
}

export function HqCockpitClient() {
  const router = useRouter();
  const [data, setData] = useState<HqDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeView, setActiveView] = useState<ViewId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [mobileKanbanTab, setMobileKanbanTab] = useState<HqTaskStatus>("todo");
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Hızlı Komut (Overview)
  const [quickRepo, setQuickRepo] = useState("");
  const [showDevForm, setShowDevForm] = useState(false);
  const [devTitle, setDevTitle] = useState("");
  const [devInstructions, setDevInstructions] = useState("");
  const [submittingJob, setSubmittingJob] = useState(false);

  // Kanban filtreleri & aksiyonlar
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [busyTaskIds, setBusyTaskIds] = useState<Record<string, boolean>>({});
  const [busyProposalIds, setBusyProposalIds] = useState<Record<string, boolean>>({});
  const [busyPrIds, setBusyPrIds] = useState<Record<string, boolean>>({});
  const [busySkillIds, setBusySkillIds] = useState<Record<string, boolean>>({});
  const [auditingRepos, setAuditingRepos] = useState<Record<string, boolean>>({});

  // Mail & Satış Akışı
  const [mailSubTab, setMailSubTab] = useState<"emails" | "leads">("emails");
  const [selectedEmail, setSelectedEmail] = useState<HqEmail | null>(null);

  // Repo Hafızası
  const [repoSearch, setRepoSearch] = useState("");
  const [repoFilter, setRepoFilter] = useState<"all" | "hidden" | "linked">("all");

  // Yetenekler (Sprint & Dept filtresi)
  const [sprintFilter, setSprintFilter] = useState<string>("ALL");
  const [skillDeptFilter, setSkillDeptFilter] = useState<string>("ALL");

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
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
        if (!quickRepo && json.repos?.length > 0) {
          setQuickRepo(json.repos[0].repo_full_name);
        }
      } catch (err) {
        console.error("[HQ Cockpit] Veri alınamadı:", err);
        notify("err", "Kokpit verileri alınırken bağlantı hatası oluştu.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router, quickRepo],
  );

  useEffect(() => {
    fetchDashboard(false);
  }, [fetchDashboard]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => fetchDashboard(false), 60_000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchDashboard]);

  const handleLogout = async () => {
    await fetch("/api/hq/logout", { method: "POST" });
    router.replace("/hq/login");
    router.refresh();
  };

  const triggerJob = async (payload: {
    job_type: HqJobType;
    repo_full_name?: string;
    title?: string;
    instructions?: string;
  }) => {
    setSubmittingJob(true);
    try {
      const res = await fetch("/api/hq/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return false;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "İş kuyruğa eklenemedi.");
      }
      notify("ok", `İş kuyruğa eklendi (${payload.job_type}).`);
      fetchDashboard(false);
      return true;
    } catch (err: any) {
      notify("err", err?.message || "İş başlatılamadı.");
      return false;
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleRepoAudit = async (repoFullName: string) => {
    setAuditingRepos((prev) => ({ ...prev, [repoFullName]: true }));
    await triggerJob({ job_type: "audit_repo", repo_full_name: repoFullName });
    setAuditingRepos((prev) => ({ ...prev, [repoFullName]: false }));
  };

  const handleDevelopSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickRepo) {
      notify("err", "Lütfen bir hedef repo seçin.");
      return;
    }
    const ok = await triggerJob({
      job_type: "develop",
      repo_full_name: quickRepo,
      title: devTitle.trim(),
      instructions: devInstructions.trim(),
    });
    if (ok) {
      setDevTitle("");
      setDevInstructions("");
      setShowDevForm(false);
    }
  };

  const handleTaskStatus = async (task: HqTask, nextStatus: HqTaskStatus) => {
    const key = String(task.id);
    if (!data || busyTaskIds[key]) return;

    const prevTasks = data.tasks;
    setBusyTaskIds((p) => ({ ...p, [key]: true }));
    setData((prev) =>
      prev
        ? {
            ...prev,
            tasks: prev.tasks.map((t) =>
              String(t.id) === key ? { ...t, status: nextStatus } : t,
            ),
          }
        : prev,
    );

    try {
      const res = await fetch(`/api/hq/tasks/${encodeURIComponent(key)}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Görev güncellenemedi.");
      notify("ok", `Görev güncellendi: ${task.title}`);
    } catch (err: any) {
      setData((prev) => (prev ? { ...prev, tasks: prevTasks } : prev));
      notify("err", err?.message || "Görev durumu değiştirilemedi.");
    } finally {
      setBusyTaskIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleProposalDecision = async (
    prop: HqProposal,
    decision: HqProposalDecision,
  ) => {
    const key = String(prop.id);
    if (!data || busyProposalIds[key]) return;

    const prevProposals = data.proposals;
    setBusyProposalIds((p) => ({ ...p, [key]: true }));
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
      if (!res.ok || !json.ok) throw new Error(json.error || "Karar iletilemedi.");
      const labels: Record<HqProposalDecision, string> = {
        approved: "Onaylandı",
        deferred: "Ertelendi",
        rejected: "Reddedildi",
      };
      notify("ok", `"${prop.title}" — ${labels[decision]}`);
    } catch (err: any) {
      setData((prev) => (prev ? { ...prev, proposals: prevProposals } : prev));
      notify("err", err?.message || "Öneri kararı iletilemedi.");
    } finally {
      setBusyProposalIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handlePrAction = async (pr: HqPr, action: "merge" | "close") => {
    const key = String(pr.id);
    if (!data || busyPrIds[key]) return;
    const confirmText =
      action === "merge"
        ? `"${pr.repo_full_name} #${pr.pr_number}" PR'ını merge etmek istediğinize emin misiniz?`
        : `"${pr.repo_full_name} #${pr.pr_number}" PR'ını kapatmak istediğinize emin misiniz?`;
    if (!window.confirm(confirmText)) return;

    const prevPrs = data.prs;
    setBusyPrIds((p) => ({ ...p, [key]: true }));
    setData((prev) =>
      prev
        ? {
            ...prev,
            prs: prev.prs.map((item) =>
              String(item.id) === key
                ? { ...item, status: action === "merge" ? "merged" : "closed" }
                : item,
            ),
          }
        : prev,
    );

    try {
      const res = await fetch(`/api/hq/prs/${encodeURIComponent(key)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "PR aksiyonu başarısız.");
      notify(
        "ok",
        `PR #${pr.pr_number} ${action === "merge" ? "başarıyla merge edildi." : "kapatıldı."}`,
      );
    } catch (err: any) {
      setData((prev) => (prev ? { ...prev, prs: prevPrs } : prev));
      notify("err", err?.message || "PR işlemi tamamlanamadı.");
    } finally {
      setBusyPrIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleSkillDecide = async (skill: HqSkill, decision: "active" | "rejected") => {
    const key = String(skill.id);
    if (!data || busySkillIds[key]) return;

    const prevSkills = data.skills;
    setBusySkillIds((p) => ({ ...p, [key]: true }));
    setData((prev) =>
      prev
        ? {
            ...prev,
            skills: prev.skills.map((s) =>
              String(s.id) === key ? { ...s, install_status: decision } : s,
            ),
          }
        : prev,
    );

    try {
      const res = await fetch(`/api/hq/skills/${encodeURIComponent(key)}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Yetenek kararı iletilemedi.");
      notify(
        "ok",
        `"${skill.name}" ${decision === "active" ? "sisteme kuruldu." : "reddedildi."}`,
      );
    } catch (err: any) {
      setData((prev) => (prev ? { ...prev, skills: prevSkills } : prev));
      notify("err", err?.message || "Yetenek kararı başarısız.");
    } finally {
      setBusySkillIds((p) => ({ ...p, [key]: false }));
    }
  };

  const handleToggleWorkflow = async (
    wf: HqAutomationWorkflow,
    nextActive: boolean,
  ) => {
    if (!data) return;
    const prevAutomations = data.automations;
    setData((prev) =>
      prev
        ? {
            ...prev,
            automations: {
              ...prev.automations,
              workflows: prev.automations.workflows.map((w) =>
                String(w.id) === String(wf.id) ? { ...w, active: nextActive } : w,
              ),
            },
          }
        : prev,
    );

    try {
      const res = await fetch(
        `/api/hq/automations/${encodeURIComponent(String(wf.id))}/toggle`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: nextActive }),
        },
      );
      if (res.status === 401) {
        router.replace("/hq/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Durum değiştirilemedi.");
      notify("ok", `"${wf.name}" ${nextActive ? "aktif edildi." : "pasife alındı."}`);
    } catch (err: any) {
      setData((prev) => (prev ? { ...prev, automations: prevAutomations } : prev));
      notify("err", err?.message || "Otomasyon durumu güncellenemedi.");
    }
  };

  // Türetilmiş listeler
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
    return (data?.repos || []).filter((r) => {
      if (repoFilter === "linked" && !isRepoLinked(r)) return false;
      if (repoFilter === "hidden" && isRepoLinked(r)) return false;
      if (!q) return true;
      return (
        r.repo_name?.toLowerCase().includes(q) ||
        r.repo_full_name?.toLowerCase().includes(q) ||
        r.primary_language?.toLowerCase().includes(q) ||
        r.architecture_summary?.toLowerCase().includes(q)
      );
    });
  }, [data?.repos, repoSearch, repoFilter]);

  const skillDepts = useMemo(() => {
    const set = new Set<string>();
    (data?.skills || []).forEach((s) => s.dept && set.add(s.dept));
    return Array.from(set).sort();
  }, [data?.skills]);

  const filteredSkills = useMemo(() => {
    return (data?.skills || []).filter((s) => {
      if (sprintFilter !== "ALL" && !String(s.sprint).includes(sprintFilter)) return false;
      if (skillDeptFilter !== "ALL" && s.dept !== skillDeptFilter) return false;
      return true;
    });
  }, [data?.skills, sprintFilter, skillDeptFilter]);

  const ov = data?.overview;
  const netCash = ov ? Number(ov.monthly_income || 0) - Number(ov.monthly_expense || 0) : 0;
  const devops = getDevopsMeta(ov?.devops_status);
  const errorEntries = Object.entries(data?.errors || {});

  const activeSkillsCount =
    ov?.active_skills ??
    (data?.skills || []).filter((s) => isSkillActive(s.install_status)).length;
  const totalSkillsCount = ov?.total_skills ?? (data?.skills?.length || 0);
  const activeJobsCount =
    ov?.active_jobs ??
    (data?.jobs || []).filter((j) => ["pending", "running"].includes(String(j.status).toLowerCase()))
      .length;

  const navItems: { id: ViewId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "overview", label: "Genel Bakış", icon: <LayoutGrid className="w-[17px] h-[17px]" /> },
    {
      id: "kanban",
      label: "Görevler",
      icon: <CheckSquare className="w-[17px] h-[17px]" />,
      badge: ov?.open_tasks ?? data?.tasks?.length,
    },
    {
      id: "mail",
      label: "Mail & Satış",
      icon: <Mail className="w-[17px] h-[17px]" />,
      badge: data?.emails?.length,
    },
    {
      id: "jobs",
      label: "İş Kuyruğu & PR",
      icon: <GitPullRequest className="w-[17px] h-[17px]" />,
      badge: activeJobsCount || data?.prs?.length,
    },
    {
      id: "proposals",
      label: "Ar-Ge Onayları",
      icon: <Lightbulb className="w-[17px] h-[17px]" />,
      badge: ov?.pending_rd,
    },
    {
      id: "repos",
      label: "Repo Hafızası",
      icon: <FolderGit2 className="w-[17px] h-[17px]" />,
      badge: data?.repos?.length,
    },
    {
      id: "automations",
      label: "Otomasyonlar (n8n)",
      icon: <Workflow className="w-[17px] h-[17px]" />,
      badge: data?.automations?.workflows?.length,
    },
    {
      id: "finance",
      label: "Finans & Medya",
      icon: <Wallet className="w-[17px] h-[17px]" />,
      badge: data?.financeMedia?.renders?.length,
    },
    {
      id: "skills",
      label: "Yetenekler & SLA",
      icon: <Sparkles className="w-[17px] h-[17px]" />,
      badge: totalSkillsCount,
    },
  ];

  const selectView = (id: ViewId) => {
    setActiveView(id);
    setMobileMenuOpen(false);
    setMoreSheetOpen(false);
  };

  const brainBadgeCount = data?.brainSummary?.badgeCount ?? 0;

  const moreSheetItems: { id: ViewId; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "automations",
      label: "Otomasyonlar (n8n)",
      icon: <Workflow className="w-5 h-5" />,
      badge: data?.automations?.workflows?.length,
    },
    {
      id: "mail",
      label: "Mail & Satış",
      icon: <Mail className="w-5 h-5" />,
      badge: data?.emails?.length,
    },
    {
      id: "jobs",
      label: "İş Kuyruğu & PR",
      icon: <GitPullRequest className="w-5 h-5" />,
      badge: activeJobsCount || data?.prs?.length,
    },
    {
      id: "proposals",
      label: "Ar-Ge Onayları",
      icon: <Lightbulb className="w-5 h-5" />,
      badge: ov?.pending_rd,
    },
    {
      id: "repos",
      label: "Repo Hafızası",
      icon: <FolderGit2 className="w-5 h-5" />,
      badge: data?.repos?.length,
    },
    {
      id: "skills",
      label: "Yetenekler & SLA",
      icon: <Sparkles className="w-5 h-5" />,
      badge: totalSkillsCount,
    },
  ];

  const isMoreViewActive = moreSheetItems.some((m) => m.id === activeView);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 flex overflow-x-hidden">
      {/* SOL KENAR ÇUBUĞU (macOS / iOS Sidebar - Masaüstü) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 border-r border-white/[0.08] bg-[#000000]/95 backdrop-blur-xl px-3.5 py-5 justify-between z-30">
        <div>
          <div className="flex items-center gap-2.5 px-2.5 pb-5 mb-4 border-b border-white/[0.08]">
            <div className="h-8 w-8 rounded-xl bg-[#0A84FF] flex items-center justify-center text-white text-xs font-semibold">
              NH
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-white truncate">
                Nexa Holding
              </div>
              <div className="text-[11px] text-zinc-500">Komuta Kokpiti</div>
            </div>
          </div>

          <nav className="space-y-1">
            <Link
              href="/hq/brain"
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold bg-gradient-to-r from-[#0A84FF]/15 to-[#5E5CE6]/15 border border-[#0A84FF]/25 text-white hover:from-[#0A84FF]/25 hover:to-[#5E5CE6]/25 transition mb-1.5"
            >
              <span className="flex items-center gap-2.5">
                <Brain className="w-4 h-4 text-[#0A84FF]" />
                <span>Nexa Brain</span>
              </span>
              {brainBadgeCount > 0 && (
                <span className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full bg-[#FF453A] text-white">
                  {brainBadgeCount}
                </span>
              )}
            </Link>
            <Link
              href="/hq/videos"
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition"
            >
              <span className="flex items-center gap-2.5">
                <Clapperboard className="w-4 h-4 text-[#FF375F]" />
                <span>Stüdyo</span>
              </span>
            </Link>
            <Link
              href="/hq/projects"
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition"
            >
              <span className="flex items-center gap-2.5">
                <FolderKanban className="w-4 h-4" />
                <span>Projeler</span>
              </span>
              {typeof ov?.active_projects === "number" && ov.active_projects > 0 && (
                <span className="text-[11px] tabular-nums px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-400">
                  {ov.active_projects}
                </span>
              )}
            </Link>
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#0A84FF]/15 text-[#0A84FF]"
                      : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`text-[11px] tabular-nums px-2 py-0.5 rounded-full ${
                        active
                          ? "bg-[#0A84FF]/20 text-[#0A84FF]"
                          : "bg-white/[0.06] text-zinc-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/[0.08] space-y-2 px-1">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 px-2">
            <span>Sunucu Durumu</span>
            <span className={`inline-flex items-center gap-1.5 font-medium ${devops.text}`}>
              <span className={`h-2 w-2 rounded-full ${devops.dot}`} />
              {devops.label}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-[#FF453A]/15 hover:text-[#FF453A] hover:border-[#FF453A]/25 py-2 text-xs font-medium text-zinc-400 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* MOBİL ÇEKMECE MENÜ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] bg-[#141417] border-r border-white/[0.08] p-4 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
                <span className="text-sm font-semibold text-white">Nexa Holding HQ</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1">
                <Link
                  href="/hq/brain"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#0A84FF]/15 to-[#5E5CE6]/15 border border-[#0A84FF]/25 text-white transition mb-1.5"
                >
                  <span className="flex items-center gap-2.5">
                    <Brain className="w-4 h-4 text-[#0A84FF]" />
                    <span>Nexa Brain</span>
                  </span>
                  {brainBadgeCount > 0 && (
                    <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full bg-[#FF453A] text-white">
                      {brainBadgeCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/hq/videos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-white transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Clapperboard className="w-4 h-4 text-[#FF375F]" />
                    <span>Stüdyo</span>
                  </span>
                </Link>
                <Link
                  href="/hq/projects"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-white transition"
                >
                  <span className="flex items-center gap-2.5">
                    <FolderKanban className="w-4 h-4" />
                    <span>Projeler</span>
                  </span>
                  {typeof ov?.active_projects === "number" && ov.active_projects > 0 && (
                    <span className="text-xs tabular-nums text-zinc-400">
                      {ov.active_projects}
                    </span>
                  )}
                </Link>
                {navItems.map((item) => {
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectView(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                        active
                          ? "bg-[#0A84FF]/15 text-[#0A84FF]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badge === "number" && item.badge > 0 && (
                        <span className="text-xs tabular-nums text-zinc-400">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] py-2.5 text-xs font-medium text-zinc-300"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>
      )}

      {/* ANA İÇERİK ALANI */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* SADE ÜST DURUM ÇUBUĞU (Mobilde tek kompakt satır, 0px yatay taşma) */}
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0A0A0C]/90 backdrop-blur-xl">
          <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="hidden md:inline-flex lg:hidden p-2 rounded-xl border border-white/[0.08] bg-zinc-900/75 text-zinc-300"
              >
                <Menu className="w-4 h-4" />
              </button>
              <span
                className={`md:hidden h-2.5 w-2.5 rounded-full shrink-0 ${devops.dot}`}
                title={`DevOps: ${devops.label}`}
              />
              <div className="min-w-0">
                <h1 className="text-[15px] sm:text-lg font-semibold tracking-tight text-white truncate">
                  {navItems.find((n) => n.id === activeView)?.label || "Komuta Kokpiti"}
                </h1>
                {data?.fetchedAt && (
                  <p className="text-[11px] text-zinc-500 tabular-nums hidden sm:block">
                    Son senkronizasyon: {formatDateTr(data.fetchedAt)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Mobil Kompakt RAM / Disk Chip */}
              <div className="flex md:hidden items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] px-2 py-1 text-[10px] text-zinc-300 tabular-nums">
                <span>R {ov ? `%${ov.ram_used_pct}` : "—"}</span>
                <span className="text-white/15">·</span>
                <span>D {ov ? `%${ov.disk_used_pct}` : "—"}</span>
              </div>

              {/* Masaüstü DevOps Sağlık & Kaynak */}
              <div className="hidden md:flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#141417] px-3.5 py-1.5 text-xs tabular-nums">
                <span className={`inline-flex items-center gap-1.5 font-medium ${devops.text}`}>
                  <span className={`h-2 w-2 rounded-full ${devops.dot}`} />
                  {devops.label}
                </span>
                <span className="text-white/15">|</span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Cpu className="w-3.5 h-3.5 text-zinc-500" />
                  RAM <strong className="text-zinc-200">{ov ? `%${ov.ram_used_pct}` : "—"}</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <HardDrive className="w-3.5 h-3.5 text-zinc-500" />
                  Disk <strong className="text-zinc-200">{ov ? `%${ov.disk_used_pct}` : "—"}</strong>
                </span>
              </div>

              {/* Chrome PWA Web Push Bildirimleri */}
              <HqPushButton onNotify={notify} />

              {/* 60 sn Oto-Yenile */}
              <button
                type="button"
                onClick={() => setAutoRefresh((v) => !v)}
                className={`hidden sm:inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  autoRefresh
                    ? "border-[#0A84FF]/30 bg-[#0A84FF]/10 text-[#0A84FF]"
                    : "border-white/[0.08] bg-[#141417] text-zinc-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    autoRefresh ? "bg-[#0A84FF]" : "bg-zinc-600"
                  }`}
                />
                <span>60sn</span>
              </button>

              {/* Yenile (mobilde min 44x44) */}
              <button
                type="button"
                onClick={() => fetchDashboard(true)}
                disabled={refreshing}
                aria-label="Yenile"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 px-2.5 sm:px-3 sm:py-1.5 text-xs font-medium text-zinc-200 transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${refreshing ? "animate-spin text-[#0A84FF]" : "text-zinc-300"}`} />
                <span className="hidden sm:inline">Yenile</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-8 space-y-6">
          {/* Bildirim */}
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

          {/* Kısmi VPS Hata Uyarısı */}
          {errorEntries.length > 0 && (
            <div className="rounded-2xl border border-[#FF9F0A]/25 bg-[#FF9F0A]/10 px-5 py-3.5 text-xs text-[#FF9F0A] space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4" />
                <span>Bazı VPS uçlarından yanıt alınamadı ({errorEntries.length}/12)</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-amber-200/80">
                {errorEntries.map(([k, v]) => (
                  <span key={k}>
                    <strong>{k}:</strong> {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#0A84FF]" />
              <span className="text-sm">Kokpit verileri senkronize ediliyor...</span>
            </div>
          ) : (
            <>
              {/* ============================================================
                  1. GENEL BAKIŞ (KOMUTA)
                 ============================================================ */}
              {activeView === "overview" && (
                <div className="space-y-6">
                  {/* 6 KPI Kartı */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 space-y-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Aktif MRR &amp; Aylık Net Nakit
                      </span>
                      <div className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {ov ? formatTry(ov.active_mrr) : "—"}
                      </div>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        Net Nakit:{" "}
                        <span
                          className={
                            netCash >= 0
                              ? "text-[#30D158] font-medium"
                              : "text-[#FF453A] font-medium"
                          }
                        >
                          {ov ? formatTry(netCash) : "—"}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 space-y-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Satış &amp; Müşteri Akışı
                      </span>
                      <div className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {ov ? `${ov.active_clients} Abone` : "—"}
                      </div>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        <span className="text-[#FF9F0A] font-medium">
                          {ov?.hot_leads ?? 0} sıcak
                        </span>{" "}
                        / {ov?.total_leads ?? 0} toplam lead
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 space-y-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Açık Görev &amp; İş Kuyruğu
                      </span>
                      <div className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {ov ? `${ov.open_tasks} Görev` : "—"}
                      </div>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        Kuyrukta aktif iş:{" "}
                        <span className="text-[#0A84FF] font-medium">{activeJobsCount}</span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 space-y-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Bekleyen Ar-Ge Fırsatları
                      </span>
                      <div className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {ov ? ov.pending_rd : "—"}
                      </div>
                      <div className="text-xs text-zinc-400">
                        Yönetici onayı bekleyen öneri
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 space-y-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Teknik Destek &amp; Otonom PR
                      </span>
                      <div className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {ov ? `${ov.open_tickets} Bilet` : "—"}
                      </div>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        Açık Pull Request:{" "}
                        <span className="text-[#0A84FF] font-medium">{ov?.open_prs ?? 0}</span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-5 space-y-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Kod &amp; Kurulu Yetenekler
                      </span>
                      <div className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {activeSkillsCount} / {totalSkillsCount} Skill
                      </div>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        {ov?.synced_repos ?? data?.repos?.length ?? 0} repo &bull;{" "}
                        {ov?.total_lessons ?? data?.lessons?.length ?? 0} kural
                      </div>
                    </div>
                  </div>

                  {/* Hızlı Komut Çubuğu */}
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-[#0A84FF]/15 text-[#0A84FF] flex items-center justify-center">
                          <Terminal className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-sm font-semibold text-white">Hızlı Komut Merkezi</h2>
                          <p className="text-xs text-zinc-400">
                            Hedef repo seçerek anında derin denetim veya otonom geliştirme işi tetikleyin.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={submittingJob}
                        onClick={() => triggerJob({ job_type: "sync_github" })}
                        className="rounded-xl border border-white/[0.08] bg-[#0A0A0C] hover:bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-200 transition disabled:opacity-50 cursor-pointer"
                      >
                        GitHub Repolarını Eşitle
                      </button>
                    </div>

                    <div className="flex flex-col md:flex-row gap-3">
                      <select
                        value={quickRepo}
                        onChange={(e) => setQuickRepo(e.target.value)}
                        className="flex-1 rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white focus:border-[#0A84FF] focus:outline-none"
                      >
                        {(data?.repos || []).length === 0 ? (
                          <option value="">Repo bulunamadı</option>
                        ) : (
                          (data?.repos || []).map((r) => (
                            <option key={String(r.id)} value={r.repo_full_name}>
                              {r.repo_full_name} ({r.primary_language || "Kod"})
                            </option>
                          ))
                        )}
                      </select>

                      <button
                        type="button"
                        disabled={submittingJob || !quickRepo}
                        onClick={() =>
                          triggerJob({ job_type: "audit_repo", repo_full_name: quickRepo })
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2.5 text-xs font-medium text-white transition disabled:opacity-40 cursor-pointer shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Derin Denetim Başlat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowDevForm((v) => !v)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] px-4 py-2.5 text-xs font-medium text-white transition cursor-pointer shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#0A84FF]" />
                        <span>Otonom Geliştirme İşi Ekle</span>
                      </button>
                    </div>

                    {showDevForm && (
                      <form
                        onSubmit={handleDevelopSubmit}
                        className="pt-4 border-t border-white/[0.08] space-y-3"
                      >
                        <input
                          required
                          value={devTitle}
                          onChange={(e) => setDevTitle(e.target.value)}
                          placeholder="İş başlığı (Örn: PayTR webhook idempotency testi ekle)"
                          className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                        />
                        <textarea
                          required
                          rows={3}
                          value={devInstructions}
                          onChange={(e) => setDevInstructions(e.target.value)}
                          placeholder="Ajan için net teknik talimatlar ve kabul kriterleri..."
                          className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowDevForm(false)}
                            className="rounded-xl border border-white/[0.08] px-4 py-2 text-xs text-zinc-400 hover:text-white"
                          >
                            Vazgeç
                          </button>
                          <button
                            type="submit"
                            disabled={submittingJob}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 px-4 py-2 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Kuyruğa Gönder</span>
                          </button>
                        </div>
                      </form>
                    )}

                    <HqQuickCommandExtras
                      notify={notify}
                      onScaffoldCreated={() => fetchDashboard(false)}
                    />
                  </div>

                  {/* Son Öğrenme Kuralları Özeti */}
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 backdrop-blur-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#0A84FF]" />
                        <h2 className="text-sm font-semibold text-white">
                          Son Öğrenme Kuralları (Holding Hafızası)
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectView("skills")}
                        className="text-xs font-medium text-[#0A84FF] hover:underline cursor-pointer"
                      >
                        Tümünü Gör
                      </button>
                    </div>

                    {(data?.lessons || []).length === 0 ? (
                      <p className="text-xs text-zinc-500 py-4">Henüz kayıtlı öğrenme kuralı yok.</p>
                    ) : (
                      <div className="divide-y divide-white/[0.06]">
                        {(data?.lessons || []).slice(0, 5).map((lesson) => (
                          <div key={String(lesson.id)} className="py-3 first:pt-0 last:pb-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 font-medium">
                                {lesson.dept}
                              </span>
                              {lesson.lesson_type && (
                                <span className="rounded-full bg-white/[0.06] text-zinc-300 px-2.5 py-0.5">
                                  {lesson.lesson_type}
                                </span>
                              )}
                              {lesson.project_name && (
                                <span className="text-zinc-500">{lesson.project_name}</span>
                              )}
                              <span className="ml-auto text-zinc-500 tabular-nums">
                                {formatDateTr(lesson.created_at)}
                              </span>
                            </div>
                            <p className="text-sm text-zinc-200 leading-relaxed">
                              {lesson.lesson_text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================
                  2. GÖREVLER (KANBAN — Mobil Segmented + Genişletilebilir Log)
                 ============================================================ */}
              {activeView === "kanban" && (
                <div className="space-y-4">
                  {/* Yatay Kaydırılabilir Proje & Departman Filtre Pill'leri */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <button
                        type="button"
                        onClick={() => setProjectFilter("ALL")}
                        className={`shrink-0 rounded-full px-3.5 min-h-[36px] text-xs font-medium border transition cursor-pointer ${
                          projectFilter === "ALL"
                            ? "bg-[#0A84FF] text-white border-[#0A84FF]"
                            : "bg-[#141417] text-zinc-400 border-white/[0.08]"
                        }`}
                      >
                        Tüm Projeler
                      </button>
                      {projects.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setProjectFilter(p)}
                          className={`shrink-0 rounded-full px-3.5 min-h-[36px] text-xs font-medium border transition cursor-pointer ${
                            projectFilter === p
                              ? "bg-[#0A84FF] text-white border-[#0A84FF]"
                              : "bg-[#141417] text-zinc-400 border-white/[0.08]"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <button
                        type="button"
                        onClick={() => setDeptFilter("ALL")}
                        className={`shrink-0 rounded-full px-3 min-h-[32px] text-[11px] font-medium border transition cursor-pointer ${
                          deptFilter === "ALL"
                            ? "bg-white/15 text-white border-white/20"
                            : "bg-[#141417] text-zinc-400 border-white/[0.08]"
                        }`}
                      >
                        Tüm Departmanlar
                      </button>
                      {departments.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDeptFilter(d)}
                          className={`shrink-0 rounded-full px-3 min-h-[32px] text-[11px] font-medium border transition cursor-pointer ${
                            deptFilter === d
                              ? "bg-white/15 text-white border-white/20"
                              : "bg-[#141417] text-zinc-400 border-white/[0.08]"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                      <span className="ml-auto shrink-0 text-xs text-zinc-500 tabular-nums pl-2">
                        {filteredTasks.length} görev
                      </span>
                    </div>
                  </div>

                  {/* Mobil iOS Segmented Control (Tek Sütun Görünüm) */}
                  <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/[0.08] bg-[#141417] p-1 lg:hidden">
                    {(
                      [
                        { key: "todo", label: "Yapılacak" },
                        { key: "in_progress", label: "Devam" },
                        { key: "done", label: "Bitti" },
                      ] as { key: HqTaskStatus; label: string }[]
                    ).map((seg) => {
                      const cnt = filteredTasks.filter((t) => t.status === seg.key).length;
                      const active = mobileKanbanTab === seg.key;
                      return (
                        <button
                          key={seg.key}
                          type="button"
                          onClick={() => setMobileKanbanTab(seg.key)}
                          className={`min-h-[44px] rounded-xl text-xs font-medium transition tabular-nums cursor-pointer ${
                            active
                              ? "bg-[#0A84FF] text-white"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {seg.label} ({cnt})
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {(
                      [
                        { key: "todo", title: "Yapılacak", dot: "bg-zinc-400" },
                        { key: "in_progress", title: "Devam Ediyor", dot: "bg-[#0A84FF]" },
                        { key: "done", title: "Tamamlandı", dot: "bg-[#30D158]" },
                      ] as { key: HqTaskStatus; title: string; dot: string }[]
                    ).map((col) => {
                      const colTasks = filteredTasks.filter((t) => t.status === col.key);
                      const hiddenOnMobile = mobileKanbanTab !== col.key;
                      return (
                        <div
                          key={col.key}
                          className={`${
                            hiddenOnMobile ? "hidden lg:block" : "block"
                          } rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-4 space-y-3`}
                        >
                          <div className="flex items-center justify-between px-1 pb-2 border-b border-white/[0.06]">
                            <span className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-200">
                              <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                              {col.title}
                            </span>
                            <span className="text-xs text-zinc-500 tabular-nums">
                              {colTasks.length}
                            </span>
                          </div>

                          {colTasks.length === 0 ? (
                            <p className="py-10 text-center text-xs text-zinc-500">
                              Bu sütunda görev yok.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {colTasks.map((task) => {
                                const taskKey = String(task.id);
                                const busy = Boolean(busyTaskIds[taskKey]);
                                const isLongDesc = (task.description || "").length > 160;
                                const isExpanded = Boolean(expandedTaskIds[taskKey]);
                                return (
                                  <div
                                    key={taskKey}
                                    className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span
                                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase ${getPriorityStyle(
                                          task.priority,
                                        )}`}
                                      >
                                        {task.priority}
                                      </span>
                                      <span className="text-[11px] text-zinc-500 truncate max-w-[200px]">
                                        {task.source_dept} &bull; {task.project_name}
                                      </span>
                                    </div>
                                    <h3 className="text-sm font-medium text-white leading-snug break-words">
                                      {task.title}
                                    </h3>
                                    {task.description && (
                                      <div className="space-y-1.5">
                                        <p
                                          className={`text-xs text-zinc-400 leading-relaxed break-words ${
                                            isExpanded
                                              ? "whitespace-pre-wrap rounded-xl bg-[#0A0A0C] border border-white/[0.06] p-3 font-mono text-[11px] max-h-64 overflow-y-auto"
                                              : "line-clamp-2"
                                          }`}
                                        >
                                          {task.description}
                                        </p>
                                        {isLongDesc && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setExpandedTaskIds((p) => ({
                                                ...p,
                                                [taskKey]: !p[taskKey],
                                              }))
                                            }
                                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0A84FF] hover:underline min-h-[36px] sm:min-h-0 cursor-pointer"
                                          >
                                            {isExpanded ? (
                                              <>
                                                <ChevronUp className="w-3.5 h-3.5" />
                                                <span>Logu Gizle</span>
                                              </>
                                            ) : (
                                              <>
                                                <ChevronDown className="w-3.5 h-3.5" />
                                                <span>Detay / Logu Göster</span>
                                              </>
                                            )}
                                          </button>
                                        )}
                                      </div>
                                    )}
                                    <div className="pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-[11px] text-zinc-500 tabular-nums">
                                        {formatDateTr(task.created_at)}
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        {col.key !== "todo" && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              handleTaskStatus(
                                                task,
                                                col.key === "done" ? "in_progress" : "todo",
                                              )
                                            }
                                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] px-3 min-h-[44px] sm:min-h-[30px] text-xs sm:text-[11px] text-zinc-300 disabled:opacity-40 cursor-pointer"
                                          >
                                            <ArrowLeft className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                                            Geri
                                          </button>
                                        )}
                                        {col.key === "todo" && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => handleTaskStatus(task, "in_progress")}
                                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0A84FF]/15 hover:bg-[#0A84FF]/25 px-3.5 min-h-[44px] sm:min-h-[30px] text-xs sm:text-[11px] font-medium text-[#0A84FF] disabled:opacity-40 cursor-pointer"
                                          >
                                            İlerlet
                                            <ArrowRight className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                                          </button>
                                        )}
                                        {col.key === "in_progress" && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => handleTaskStatus(task, "done")}
                                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#30D158]/15 hover:bg-[#30D158]/25 px-3.5 min-h-[44px] sm:min-h-[30px] text-xs sm:text-[11px] font-medium text-[#30D158] disabled:opacity-40 cursor-pointer"
                                          >
                                            <Check className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                                            Tamamla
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

              {/* ============================================================
                  3. MAİL & SATIŞ AKIŞI
                 ============================================================ */}
              {activeView === "mail" && (
                <div className="space-y-5">
                  <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#141417] p-1">
                    <button
                      type="button"
                      onClick={() => setMailSubTab("emails")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        mailSubTab === "emails"
                          ? "bg-[#0A84FF] text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      E-Postalar ({data?.emails?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMailSubTab("leads")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        mailSubTab === "leads"
                          ? "bg-[#0A84FF] text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      CRM Lead&apos;ler ({data?.leads?.length || 0})
                    </button>
                  </div>

                  {mailSubTab === "emails" ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Sol: Mail Listesi */}
                      <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
                        {(data?.emails || []).length === 0 ? (
                          <div className="py-16 text-center text-xs text-zinc-500">
                            Henüz kayıtlı e-posta bulunmuyor.
                          </div>
                        ) : (
                          <div className="divide-y divide-white/[0.06] max-h-[680px] overflow-y-auto">
                            {(data?.emails || []).map((em) => {
                              const active = selectedEmail?.id === em.id;
                              const isOut = String(em.direction).toLowerCase() === "outbound";
                              return (
                                <button
                                  key={String(em.id)}
                                  type="button"
                                  onClick={() => setSelectedEmail(em)}
                                  className={`w-full text-left p-4 transition cursor-pointer ${
                                    active
                                      ? "bg-[#0A84FF]/15"
                                      : "hover:bg-white/[0.03]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <span
                                      className={`rounded-full px-2 py-0.5 font-medium ${
                                        isOut
                                          ? "bg-[#0A84FF]/15 text-[#0A84FF]"
                                          : "bg-[#30D158]/15 text-[#30D158]"
                                      }`}
                                    >
                                      {isOut ? "Giden" : "Gelen"}
                                    </span>
                                    <span className="text-zinc-500 tabular-nums">
                                      {formatDateTr(em.created_at)}
                                    </span>
                                  </div>
                                  <div className="mt-1.5 text-sm font-medium text-white truncate">
                                    {em.subject || "(Konusuz)"}
                                  </div>
                                  <div className="mt-0.5 text-xs text-zinc-400 truncate">
                                    {em.company_name || em.contact_email} &bull; {em.project_name}
                                  </div>
                                  <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500">
                                    <span className="truncate">{em.from_email}</span>
                                    <span className="shrink-0 capitalize text-zinc-400">
                                      {em.status}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Sağ: Temiz Okuma Paneli */}
                      <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6">
                        {!selectedEmail ? (
                          <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-zinc-500 gap-2">
                            <Inbox className="w-8 h-8 text-zinc-600" />
                            <p className="text-sm">
                              Tam metin içeriğini görmek için soldan bir e-posta seçin.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-5">
                            <div className="pb-4 border-b border-white/[0.08] space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-xs font-medium">
                                  {selectedEmail.project_name || "Genel"}
                                </span>
                                <span className="text-xs text-zinc-400 tabular-nums">
                                  {formatDateTr(selectedEmail.created_at)}
                                </span>
                              </div>
                              <h2 className="text-lg font-semibold text-white">
                                {selectedEmail.subject || "(Konusuz)"}
                              </h2>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-400 pt-1">
                                <div>
                                  <span className="text-zinc-500">Gönderen:</span>{" "}
                                  <span className="text-zinc-200">{selectedEmail.from_email}</span>
                                </div>
                                <div>
                                  <span className="text-zinc-500">Alıcı:</span>{" "}
                                  <span className="text-zinc-200">
                                    {selectedEmail.company_name
                                      ? `${selectedEmail.company_name} (${selectedEmail.contact_email})`
                                      : selectedEmail.contact_email}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0C] p-5 text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed max-h-[480px] overflow-y-auto">
                              {selectedEmail.body || "E-posta metin içeriği boş."}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
                      {(data?.leads || []).length === 0 ? (
                        <div className="py-16 text-center text-xs text-zinc-500">
                          Henüz CRM lead kaydı bulunmuyor.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-white/[0.08] bg-[#141417] text-zinc-400">
                              <tr>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">Şirket / Kişi</th>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">E-Posta</th>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">Telefon / WhatsApp</th>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">Proje</th>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">Kaynak</th>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">Durum</th>
                                <th className="py-3.5 px-5 font-medium whitespace-nowrap">Tarih</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.06]">
                              {(data?.leads || []).map((lead, idx) => {
                                const phoneInfo = parseLeadPhone(lead.phone || lead.contact_phone);
                                return (
                                  <tr key={String(lead.id ?? idx)} className="hover:bg-white/[0.02]">
                                    <td className="py-3.5 px-5 font-medium text-white whitespace-nowrap">
                                      {lead.company_name || lead.name || lead.contact_name || "—"}
                                    </td>
                                    <td className="py-3.5 px-5 text-zinc-300 whitespace-nowrap">
                                      {lead.email || lead.contact_email || "—"}
                                    </td>
                                    <td className="py-3.5 px-5 whitespace-nowrap">
                                      {!phoneInfo ? (
                                        <span className="text-zinc-500">—</span>
                                      ) : phoneInfo.isMobile && phoneInfo.waUrl ? (
                                        <a
                                          href={phoneInfo.waUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#30D158]/30 bg-[#30D158]/15 hover:bg-[#30D158]/25 px-2.5 py-1 text-[11px] font-medium text-[#30D158] transition tabular-nums whitespace-nowrap"
                                        >
                                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                          <span>WhatsApp</span>
                                          <span className="text-zinc-200/90 font-normal">
                                            {phoneInfo.display}
                                          </span>
                                        </a>
                                      ) : (
                                        <a
                                          href={phoneInfo.telUrl}
                                          className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#0A84FF] transition tabular-nums whitespace-nowrap"
                                        >
                                          <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                          <span>{phoneInfo.display}</span>
                                        </a>
                                      )}
                                    </td>
                                    <td className="py-3.5 px-5 text-zinc-400 whitespace-nowrap">
                                      {lead.project_name || "—"}
                                    </td>
                                    <td className="py-3.5 px-5 text-zinc-400 whitespace-nowrap">
                                      {lead.source || "—"}
                                    </td>
                                    <td className="py-3.5 px-5 whitespace-nowrap">
                                      <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 text-[11px] font-medium">
                                        {lead.status || lead.stage || "Yeni"}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-5 text-zinc-500 tabular-nums whitespace-nowrap">
                                      {formatDateTr(lead.created_at)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================
                  4. İŞ KUYRUĞU & OTONOM PR'LAR
                 ============================================================ */}
              {activeView === "jobs" && (
                <div className="space-y-6">
                  {/* Üst: Canlı dev_jobs Tablosu */}
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-white">
                        Canlı İş Kuyruğu (dev_jobs)
                      </h2>
                      <span className="text-xs text-zinc-400 tabular-nums">
                        {data?.jobs?.length || 0} kayıt
                      </span>
                    </div>

                    {(data?.jobs || []).length === 0 ? (
                      <div className="py-12 text-center text-xs text-zinc-500">
                        İş kuyruğunda henüz kayıt yok.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-white/[0.08] bg-[#141417] text-zinc-400">
                            <tr>
                              <th className="py-3 px-5 font-medium">Tür</th>
                              <th className="py-3 px-5 font-medium">Repo &amp; Başlık</th>
                              <th className="py-3 px-5 font-medium">Durum</th>
                              <th className="py-3 px-5 font-medium">Hata / Not</th>
                              <th className="py-3 px-5 font-medium">Güncelleme</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.06]">
                            {(data?.jobs || []).map((job) => {
                              const st = getJobStatusStyle(job.status);
                              return (
                                <tr key={String(job.id)} className="hover:bg-white/[0.02]">
                                  <td className="py-3.5 px-5 font-mono text-zinc-300 whitespace-nowrap">
                                    {job.job_type}
                                  </td>
                                  <td className="py-3.5 px-5">
                                    <div className="font-medium text-white">
                                      {job.title || job.repo_full_name || "Sistem İşi"}
                                    </div>
                                    {job.repo_full_name && job.title && (
                                      <div className="text-[11px] text-zinc-500">
                                        {job.repo_full_name}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-5 whitespace-nowrap">
                                    <span
                                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.cls}`}
                                    >
                                      {st.label}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-5 max-w-md">
                                    {job.error_text ? (
                                      <span className="text-[#FF453A] line-clamp-2">
                                        {job.error_text}
                                      </span>
                                    ) : (
                                      <span className="text-zinc-500">
                                        {job.instructions?.slice(0, 90) || "—"}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-5 text-zinc-500 tabular-nums whitespace-nowrap">
                                    {formatDateTr(job.updated_at || job.created_at)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Alt: Otonom GitHub PR Kartları */}
                  <div className="space-y-3">
                    <h2 className="text-sm font-semibold text-white px-1">
                      Otonom GitHub Pull Request&apos;leri ({data?.prs?.length || 0})
                    </h2>

                    {(data?.prs || []).length === 0 ? (
                      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 py-12 text-center text-xs text-zinc-500">
                        Henüz oluşturulmuş otonom PR bulunmuyor.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {(data?.prs || []).map((pr) => {
                          const filesList = Array.isArray(pr.files_changed) ? pr.files_changed : [];
                          const filesCount = Array.isArray(pr.files_changed)
                            ? pr.files_changed.length
                            : Number(pr.files_changed || 0);
                          return (
                            <div
                              key={String(pr.id)}
                              className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-medium text-[#0A84FF]">
                                      {pr.repo_full_name} #{pr.pr_number}
                                    </span>
                                    <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-300">
                                      {pr.branch_name}
                                    </span>
                                    <span className="rounded-full bg-[#30D158]/15 text-[#30D158] px-2 py-0.5 text-[11px] font-medium">
                                      {pr.status}
                                    </span>
                                  </div>
                                  <h3 className="text-sm font-semibold text-white">{pr.title}</h3>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  {String(pr.status).toLowerCase() === "open" && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={Boolean(busyPrIds[String(pr.id)])}
                                        onClick={() => handlePrAction(pr, "merge")}
                                        className="inline-flex items-center gap-1 rounded-xl bg-[#30D158]/15 hover:bg-[#30D158]/25 px-3 py-1.5 text-xs font-medium text-[#30D158] disabled:opacity-40 cursor-pointer"
                                      >
                                        <GitMerge className="w-3.5 h-3.5" />
                                        <span>Merge Et</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={Boolean(busyPrIds[String(pr.id)])}
                                        onClick={() => handlePrAction(pr, "close")}
                                        className="inline-flex items-center gap-1 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 px-3 py-1.5 text-xs font-medium text-[#FF453A] disabled:opacity-40 cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                        <span>Kapat</span>
                                      </button>
                                    </>
                                  )}
                                  {pr.pr_url && (
                                    <a
                                      href={pr.pr_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF]/15 hover:bg-[#0A84FF]/25 px-3 py-1.5 text-xs font-medium text-[#0A84FF]"
                                    >
                                      <span>GitHub</span>
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                </div>
                              </div>

                              {pr.summary && (
                                <p className="text-xs text-zinc-400 leading-relaxed">{pr.summary}</p>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px] text-zinc-400">
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <FileCode2 className="w-3.5 h-3.5 text-zinc-500" />
                                  {filesCount} değişen dosya
                                </span>
                                <span className="tabular-nums">{formatDateTr(pr.created_at)}</span>
                              </div>

                              {filesList.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {filesList.slice(0, 8).map((f) => (
                                    <code
                                      key={f}
                                      className="rounded-lg bg-[#0A0A0C] border border-white/[0.06] px-2 py-0.5 text-[10px] text-zinc-300"
                                    >
                                      {f}
                                    </code>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================
                  5. AR-GE & FIRSAT ONAYLARI
                 ============================================================ */}
              {activeView === "proposals" && (
                <div className="space-y-4">
                  {(data?.proposals || []).length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 py-16 text-center text-xs text-zinc-500">
                      Henüz kayıtlı Ar-Ge veya fırsat önerisi bulunmuyor.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {(data?.proposals || []).map((prop) => {
                        const isPending = String(prop.status).toLowerCase() === "pending";
                        const busy = Boolean(busyProposalIds[String(prop.id)]);
                        return (
                          <div
                            key={String(prop.id)}
                            className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 flex flex-col justify-between gap-5"
                          >
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 font-medium">
                                    {prop.category}
                                  </span>
                                  <span className="rounded-full bg-white/[0.06] text-zinc-300 px-2.5 py-0.5">
                                    {prop.target_project}
                                  </span>
                                </div>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                    prop.status === "approved"
                                      ? "bg-[#30D158]/15 text-[#30D158]"
                                      : prop.status === "rejected"
                                        ? "bg-[#FF453A]/15 text-[#FF453A]"
                                        : prop.status === "deferred"
                                          ? "bg-[#FF9F0A]/15 text-[#FF9F0A]"
                                          : "bg-white/[0.08] text-zinc-200"
                                  }`}
                                >
                                  {prop.status}
                                </span>
                              </div>

                              <h3 className="text-base font-semibold text-white">{prop.title}</h3>

                              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                                <p>
                                  <span className="text-zinc-500 font-medium">Fırsat: </span>
                                  {prop.opportunity_summary}
                                </p>
                                <p>
                                  <span className="text-zinc-500 font-medium">Plan: </span>
                                  {prop.execution_plan}
                                </p>
                                <div className="rounded-xl bg-[#0A0A0C] border border-white/[0.06] px-3.5 py-2.5 text-zinc-200">
                                  <span className="text-[#30D158] font-medium">Beklenen Etki: </span>
                                  {prop.estimated_impact}
                                </div>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                              <span className="text-[11px] text-zinc-500 tabular-nums">
                                {formatDateTr(prop.created_at)}
                              </span>

                              {isPending && (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleProposalDecision(prop, "approved")}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#30D158]/15 hover:bg-[#30D158]/25 px-3.5 py-1.5 text-xs font-medium text-[#30D158] disabled:opacity-40 cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    Onayla
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleProposalDecision(prop, "deferred")}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF9F0A]/15 hover:bg-[#FF9F0A]/25 px-3.5 py-1.5 text-xs font-medium text-[#FF9F0A] disabled:opacity-40 cursor-pointer"
                                  >
                                    <Clock className="w-3.5 h-3.5" />
                                    Ertele
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleProposalDecision(prop, "rejected")}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 px-3.5 py-1.5 text-xs font-medium text-[#FF453A] disabled:opacity-40 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    Reddet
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

              {/* ============================================================
                  6. REPO HAFIZASI (47 REPO)
                 ============================================================ */}
              {activeView === "repos" && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={repoSearch}
                        onChange={(e) => setRepoSearch(e.target.value)}
                        placeholder="Repo adı, dil veya mimari özet ara..."
                        className="w-full rounded-xl border border-white/[0.08] bg-[#141417] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#0A84FF] focus:outline-none"
                      />
                    </div>

                    <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#141417] p-1 self-start">
                      {[
                        { id: "all", label: "Tümü" },
                        { id: "hidden", label: "Gizli Ürünler" },
                        { id: "linked", label: "Bağlı Ürünler" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setRepoFilter(f.id as any)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                            repoFilter === f.id
                              ? "bg-[#0A84FF] text-white"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredRepos.length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 py-16 text-center text-xs text-zinc-500">
                      Seçili filtreyle eşleşen repo bulunamadı.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filteredRepos.map((repo) => {
                        const isAuditing = Boolean(auditingRepos[repo.repo_full_name]);
                        return (
                          <div
                            key={String(repo.id)}
                            className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-5 flex flex-col justify-between gap-4"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h3 className="text-sm font-semibold text-white truncate">
                                    {repo.repo_name}
                                  </h3>
                                  <p className="text-[11px] text-zinc-500 truncate">
                                    {repo.repo_full_name}
                                  </p>
                                </div>
                                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-zinc-300 shrink-0">
                                  {repo.primary_language || "Kod"}
                                </span>
                              </div>
                              <p className="text-xs text-zinc-400 leading-relaxed line-clamp-4">
                                {repo.architecture_summary || "Mimari özet henüz oluşturulmadı."}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-white/[0.06] space-y-3">
                              <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
                                <span>{repo.file_count} dosya</span>
                                <span>Denetim: {formatDateTr(repo.last_audited_at)}</span>
                              </div>
                              <button
                                type="button"
                                disabled={isAuditing}
                                onClick={() => handleRepoAudit(repo.repo_full_name)}
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0A84FF]/30 bg-[#0A84FF]/10 hover:bg-[#0A84FF]/20 py-2 text-xs font-medium text-[#0A84FF] transition disabled:opacity-40 cursor-pointer"
                              >
                                {isAuditing ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Play className="w-3.5 h-3.5" />
                                )}
                                <span>Denetle (audit_repo)</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================
                  6b. OTOMASYONLAR (n8n)
                 ============================================================ */}
              {activeView === "automations" && data?.automations && (
                <HqAutomationsView
                  automations={data.automations}
                  onToggleWorkflow={handleToggleWorkflow}
                  onDraftCreated={() => fetchDashboard(false)}
                  notify={notify}
                />
              )}

              {/* ============================================================
                  6c. FİNANS & MEDYA
                 ============================================================ */}
              {activeView === "finance" && data?.financeMedia && (
                <HqFinanceMediaView
                  data={data.financeMedia}
                  notify={notify}
                  onRefresh={() => fetchDashboard(false)}
                />
              )}

              {/* ============================================================
                  7. YETENEKLER, AJANLAR & ÖĞRENME + SLA
                 ============================================================ */}
              {activeView === "skills" && (
                <div className="space-y-6">
                  {/* Agent Skills Doğrulama Panosu */}
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold text-white">
                          Ajan Yetenekleri Doğrulama Panosu (agent_skills)
                        </h2>
                        <p className="text-xs text-zinc-400 tabular-nums mt-0.5">
                          {activeSkillsCount} aktif / {totalSkillsCount} toplam yetenek
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0A0A0C] p-1">
                          {["ALL", "1", "2", "3", "4"].map((sp) => (
                            <button
                              key={sp}
                              type="button"
                              onClick={() => setSprintFilter(sp)}
                              className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                                sprintFilter === sp
                                  ? "bg-[#0A84FF] text-white"
                                  : "text-zinc-400 hover:text-white"
                              }`}
                            >
                              {sp === "ALL" ? "Tüm Sprintler" : `Sprint ${sp}`}
                            </button>
                          ))}
                        </div>

                        <select
                          value={skillDeptFilter}
                          onChange={(e) => setSkillDeptFilter(e.target.value)}
                          className="rounded-xl border border-white/[0.08] bg-[#0A0A0C] px-3 py-1.5 text-xs text-white focus:border-[#0A84FF] focus:outline-none"
                        >
                          <option value="ALL">Tüm Departmanlar</option>
                          {skillDepts.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {filteredSkills.length === 0 ? (
                      <p className="py-10 text-center text-xs text-zinc-500">
                        Seçili filtreye uygun ajan yeteneği bulunamadı.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                        {filteredSkills.map((sk) => {
                          const statusLower = String(sk.install_status || "").toLowerCase();
                          const active = isSkillActive(sk.install_status);
                          const isRecommended = statusLower === "recommended";
                          const isRejected = statusLower === "rejected";
                          const busySkill = Boolean(busySkillIds[String(sk.id)]);
                          return (
                            <div
                              key={String(sk.id)}
                              className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-medium text-zinc-400">
                                    {sk.dept} &bull; Sprint {sk.sprint}
                                  </span>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                      active
                                        ? "bg-[#30D158]/15 text-[#30D158]"
                                        : isRecommended
                                          ? "bg-[#FF9F0A]/15 text-[#FF9F0A]"
                                          : isRejected
                                            ? "bg-[#FF453A]/15 text-[#FF453A]"
                                            : "bg-white/[0.06] text-zinc-400"
                                    }`}
                                  >
                                    {active
                                      ? "AKTİF"
                                      : isRecommended
                                        ? "ÖNERİLEN"
                                        : isRejected
                                          ? "REDDEDİLDİ"
                                          : "PLANLANDI"}
                                  </span>
                                </div>
                                <h3 className="text-sm font-semibold text-white">{sk.name}</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">
                                  {sk.description}
                                </p>
                              </div>
                              <div className="space-y-2.5 pt-2.5 border-t border-white/[0.06]">
                                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                                  <span className="truncate font-mono">{sk.source_repo || sk.skill_key}</span>
                                  {sk.verified_at && (
                                    <span className="shrink-0 tabular-nums">
                                      {formatDateTr(sk.verified_at)}
                                    </span>
                                  )}
                                </div>
                                {isRecommended && (
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      disabled={busySkill}
                                      onClick={() => handleSkillDecide(sk, "active")}
                                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#30D158]/15 hover:bg-[#30D158]/25 py-1.5 text-xs font-medium text-[#30D158] disabled:opacity-40 cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      Sisteme Kur
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busySkill}
                                      onClick={() => handleSkillDecide(sk, "rejected")}
                                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 py-1.5 text-xs font-medium text-[#FF453A] disabled:opacity-40 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      Reddet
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

                  {/* Holding Öğrenme Belleği */}
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#0A84FF]" />
                        Öğrenme Belleği (holding_lessons)
                      </h2>
                      <span className="text-xs text-zinc-500 tabular-nums">
                        {data?.lessons?.length || 0} kural
                      </span>
                    </div>

                    {(data?.lessons || []).length === 0 ? (
                      <p className="text-xs text-zinc-500 py-4">Henüz öğrenme kaydı yok.</p>
                    ) : (
                      <div className="divide-y divide-white/[0.06]">
                        {(data?.lessons || []).map((l) => (
                          <div key={String(l.id)} className="py-3 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 font-medium">
                                {l.dept}
                              </span>
                              <span className="rounded-full bg-white/[0.06] text-zinc-300 px-2.5 py-0.5">
                                {l.lesson_type}
                              </span>
                              {l.project_name && (
                                <span className="text-zinc-500">{l.project_name}</span>
                              )}
                              <span className="ml-auto text-zinc-500 tabular-nums">
                                {formatDateTr(l.created_at)}
                              </span>
                            </div>
                            <p className="text-sm text-zinc-200">{l.lesson_text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Destek & SLA Tablosu */}
                  <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/75 overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                        <LifeBuoy className="w-4 h-4 text-[#0A84FF]" />
                        Teknik Destek &amp; SLA (support_tickets)
                      </h2>
                      <span className="text-xs text-zinc-500 tabular-nums">
                        {data?.tickets?.length || 0} bilet
                      </span>
                    </div>

                    {(data?.tickets || []).length === 0 ? (
                      <div className="py-12 text-center text-xs text-zinc-500">
                        Açık veya kayıtlı destek bileti bulunmuyor.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-white/[0.08] bg-[#141417] text-zinc-400">
                            <tr>
                              <th className="py-3 px-5 font-medium">Kod</th>
                              <th className="py-3 px-5 font-medium">Öncelik</th>
                              <th className="py-3 px-5 font-medium">Müşteri</th>
                              <th className="py-3 px-5 font-medium">Proje</th>
                              <th className="py-3 px-5 font-medium">Konu</th>
                              <th className="py-3 px-5 font-medium">Durum</th>
                              <th className="py-3 px-5 font-medium">SLA Bitiş</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.06]">
                            {(data?.tickets || []).map((t) => (
                              <tr key={String(t.id)} className="hover:bg-white/[0.02]">
                                <td className="py-3.5 px-5 font-mono font-medium text-[#0A84FF] whitespace-nowrap">
                                  {t.ticket_code}
                                </td>
                                <td className="py-3.5 px-5 whitespace-nowrap">
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase ${getPriorityStyle(
                                      t.priority,
                                    )}`}
                                  >
                                    {t.priority}
                                  </span>
                                </td>
                                <td className="py-3.5 px-5 text-white whitespace-nowrap">
                                  {t.client_name}
                                </td>
                                <td className="py-3.5 px-5 text-zinc-400 whitespace-nowrap">
                                  {t.project_name}
                                </td>
                                <td className="py-3.5 px-5 text-zinc-200 max-w-md">{t.subject}</td>
                                <td className="py-3.5 px-5 text-zinc-300 whitespace-nowrap">
                                  {t.status}
                                </td>
                                <td className="py-3.5 px-5 text-[#FF9F0A] tabular-nums whitespace-nowrap">
                                  {formatDateTr(t.sla_due_at)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* MOBİL SABİT iOS ALT SEKME ÇUBUĞU (Bottom Tab Bar — < md) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-xl bg-[#0A0A0C]/90 border-t border-white/[0.08] pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 px-1 pt-1 pb-1.5">
          <button
            type="button"
            onClick={() => selectView("overview")}
            className={`flex flex-col items-center justify-center gap-1 min-h-[50px] rounded-xl transition cursor-pointer ${
              activeView === "overview" ? "text-[#0A84FF]" : "text-zinc-500"
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">Özet</span>
          </button>

          <Link
            href="/hq/brain"
            className="flex flex-col items-center justify-center gap-1 min-h-[50px] rounded-xl text-[#0A84FF] transition"
          >
            <span className="relative">
              <Brain className="w-5 h-5" />
              {brainBadgeCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF453A] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {brainBadgeCount}
                </span>
              )}
            </span>
            <span className="text-[10px] font-semibold leading-none">Brain</span>
          </Link>

          {(
            [
              { id: "kanban", label: "Görevler", icon: <CheckSquare className="w-5 h-5" /> },
              { id: "finance", label: "Medya", icon: <Wallet className="w-5 h-5" /> },
            ] as { id: ViewId; label: string; icon: React.ReactNode }[]
          ).map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectView(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[50px] rounded-xl transition cursor-pointer ${
                  active ? "text-[#0A84FF]" : "text-zinc-500"
                }`}
              >
                {tab.icon}
                <span className="text-[10px] font-medium leading-none">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreSheetOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 min-h-[50px] rounded-xl transition cursor-pointer ${
              isMoreViewActive || moreSheetOpen ? "text-[#0A84FF]" : "text-zinc-500"
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">Diğer</span>
          </button>
        </div>
      </nav>

      {/* MOBİL iOS BOTTOM SHEET ("Diğer" Menüsü) */}
      {moreSheetOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMoreSheetOpen(false)}
          />
          <div className="relative z-10 rounded-t-3xl border-t border-white/[0.1] bg-[#141417] px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-2 shadow-2xl">
            <div className="mx-auto w-10 h-1 rounded-full bg-zinc-700 mb-3" />
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-sm font-semibold text-white">Diğer Bölümler</span>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <Link
                href="/hq/videos"
                onClick={() => setMoreSheetOpen(false)}
                className="w-full flex items-center justify-between px-4 min-h-[48px] rounded-2xl text-sm font-medium bg-[#FF375F]/15 text-[#FF375F] hover:bg-[#FF375F]/20 transition"
              >
                <span className="flex items-center gap-3">
                  <Clapperboard className="w-5 h-5" />
                  <span>Video Stüdyosu</span>
                </span>
              </Link>
              <Link
                href="/hq/projects"
                onClick={() => setMoreSheetOpen(false)}
                className="w-full flex items-center justify-between px-4 min-h-[48px] rounded-2xl text-sm font-medium bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/20 transition"
              >
                <span className="flex items-center gap-3">
                  <FolderKanban className="w-5 h-5" />
                  <span>Projeler</span>
                </span>
                {typeof ov?.active_projects === "number" && ov.active_projects > 0 && (
                  <span className="text-xs tabular-nums px-2.5 py-0.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF]">
                    {ov.active_projects}
                  </span>
                )}
              </Link>
              {moreSheetItems.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectView(item.id)}
                    className={`w-full flex items-center justify-between px-4 min-h-[48px] rounded-2xl text-sm font-medium transition cursor-pointer ${
                      active
                        ? "bg-[#0A84FF]/15 text-[#0A84FF]"
                        : "bg-white/[0.03] text-zinc-200 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="text-xs tabular-nums px-2.5 py-0.5 rounded-full bg-white/[0.08] text-zinc-300">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 min-h-[48px] rounded-2xl bg-[#FF453A]/15 text-[#FF453A] text-sm font-medium cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Çıkış Yap</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
