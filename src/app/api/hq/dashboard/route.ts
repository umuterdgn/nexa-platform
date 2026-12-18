import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type {
  HqDashboardResponse,
  HqOverview,
  HqTask,
  HqProposal,
  HqPr,
  HqRepo,
  HqTicket,
  HqEmail,
  HqLead,
  HqJob,
  HqLesson,
  HqPerformance,
  HqSkill,
  HqAutomationsData,
  HqFinanceMediaData,
  HqBrainStateResponse,
  HqBrainSummary,
} from "@/types/hq";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  const [
    overviewRes,
    tasksRes,
    proposalsRes,
    prsRes,
    reposRes,
    ticketsRes,
    emailsRes,
    jobsRes,
    lessonsRes,
    skillsRes,
    automationsRes,
    financeMediaRes,
    brainStateRes,
  ] = await Promise.allSettled([
    hqVpsFetch<{ ok: boolean; overview: HqOverview }>("/hq/overview"),
    hqVpsFetch<{ ok: boolean; tasks: HqTask[] }>("/hq/tasks"),
    hqVpsFetch<{ ok: boolean; proposals: HqProposal[] }>("/hq/proposals"),
    hqVpsFetch<{ ok: boolean; prs: HqPr[] }>("/hq/prs"),
    hqVpsFetch<{ ok: boolean; repos: HqRepo[] }>("/hq/repos"),
    hqVpsFetch<{ ok: boolean; tickets: HqTicket[] }>("/hq/tickets"),
    hqVpsFetch<{ ok: boolean; emails: HqEmail[]; leads?: HqLead[] }>("/hq/emails"),
    hqVpsFetch<{ ok: boolean; jobs: HqJob[] }>("/hq/jobs"),
    hqVpsFetch<{ ok: boolean; lessons: HqLesson[]; performance?: HqPerformance[] }>("/hq/lessons"),
    hqVpsFetch<{ ok: boolean; skills: HqSkill[] }>("/hq/skills"),
    hqVpsFetch<{ ok: boolean } & Partial<HqAutomationsData>>("/hq/automations"),
    hqVpsFetch<{ ok: boolean } & Partial<HqFinanceMediaData>>("/hq/finance-media"),
    hqVpsFetch<Partial<HqBrainStateResponse>>("/hq/brain/state?session_id=default"),
  ]);

  const errors: Record<string, string> = {};

  const overview =
    overviewRes.status === "fulfilled"
      ? overviewRes.value?.overview ?? null
      : ((errors.overview = overviewRes.reason?.message || "Overview alınamadı"), null);

  const tasks =
    tasksRes.status === "fulfilled" && Array.isArray(tasksRes.value?.tasks)
      ? tasksRes.value.tasks
      : tasksRes.status === "rejected"
        ? ((errors.tasks = tasksRes.reason?.message || "Görevler alınamadı"), [])
        : [];

  const proposals =
    proposalsRes.status === "fulfilled" && Array.isArray(proposalsRes.value?.proposals)
      ? proposalsRes.value.proposals
      : proposalsRes.status === "rejected"
        ? ((errors.proposals = proposalsRes.reason?.message || "Ar-Ge önerileri alınamadı"), [])
        : [];

  const prs =
    prsRes.status === "fulfilled" && Array.isArray(prsRes.value?.prs)
      ? prsRes.value.prs
      : prsRes.status === "rejected"
        ? ((errors.prs = prsRes.reason?.message || "PR listesi alınamadı"), [])
        : [];

  const repos =
    reposRes.status === "fulfilled" && Array.isArray(reposRes.value?.repos)
      ? reposRes.value.repos
      : reposRes.status === "rejected"
        ? ((errors.repos = reposRes.reason?.message || "Repo hafızası alınamadı"), [])
        : [];

  const tickets =
    ticketsRes.status === "fulfilled" && Array.isArray(ticketsRes.value?.tickets)
      ? ticketsRes.value.tickets
      : ticketsRes.status === "rejected"
        ? ((errors.tickets = ticketsRes.reason?.message || "Destek biletleri alınamadı"), [])
        : [];

  const emails =
    emailsRes.status === "fulfilled" && Array.isArray(emailsRes.value?.emails)
      ? emailsRes.value.emails
      : emailsRes.status === "rejected"
        ? ((errors.emails = emailsRes.reason?.message || "E-postalar alınamadı"), [])
        : [];

  const leads =
    emailsRes.status === "fulfilled" && Array.isArray(emailsRes.value?.leads)
      ? emailsRes.value.leads
      : [];

  const jobs =
    jobsRes.status === "fulfilled" && Array.isArray(jobsRes.value?.jobs)
      ? jobsRes.value.jobs
      : jobsRes.status === "rejected"
        ? ((errors.jobs = jobsRes.reason?.message || "İş kuyruğu alınamadı"), [])
        : [];

  const lessons =
    lessonsRes.status === "fulfilled" && Array.isArray(lessonsRes.value?.lessons)
      ? lessonsRes.value.lessons
      : lessonsRes.status === "rejected"
        ? ((errors.lessons = lessonsRes.reason?.message || "Öğrenme kayıtları alınamadı"), [])
        : [];

  const performance =
    lessonsRes.status === "fulfilled" && Array.isArray(lessonsRes.value?.performance)
      ? lessonsRes.value.performance
      : [];

  const skills =
    skillsRes.status === "fulfilled" && Array.isArray(skillsRes.value?.skills)
      ? skillsRes.value.skills
      : skillsRes.status === "rejected"
        ? ((errors.skills = skillsRes.reason?.message || "Ajan yetenekleri alınamadı"), [])
        : [];

  const automations: HqAutomationsData =
    automationsRes.status === "fulfilled"
      ? {
          n8n_connected: Boolean(automationsRes.value?.n8n_connected),
          n8n_note: String(automationsRes.value?.n8n_note || ""),
          workflows: Array.isArray(automationsRes.value?.workflows)
            ? automationsRes.value.workflows
            : [],
          drafts: Array.isArray(automationsRes.value?.drafts)
            ? automationsRes.value.drafts
            : [],
        }
      : ((errors.automations =
          automationsRes.reason?.message || "Otomasyon verileri alınamadı"),
        { n8n_connected: false, n8n_note: "", workflows: [], drafts: [] });

  const financeMedia: HqFinanceMediaData =
    financeMediaRes.status === "fulfilled"
      ? {
          ledger: Array.isArray(financeMediaRes.value?.ledger)
            ? financeMediaRes.value.ledger
            : [],
          subscriptions: Array.isArray(financeMediaRes.value?.subscriptions)
            ? financeMediaRes.value.subscriptions
            : [],
          social_accounts: Array.isArray(financeMediaRes.value?.social_accounts)
            ? financeMediaRes.value.social_accounts
            : [],
          renders: Array.isArray(financeMediaRes.value?.renders)
            ? financeMediaRes.value.renders
            : [],
          media_queue: Array.isArray(financeMediaRes.value?.media_queue)
            ? financeMediaRes.value.media_queue
            : [],
        }
      : ((errors.finance_media =
          financeMediaRes.reason?.message || "Finans ve medya verileri alınamadı"),
        { ledger: [], subscriptions: [], social_accounts: [], renders: [], media_queue: [] });

  let brainSummary: HqBrainSummary = {
    pendingProposals: 0,
    openSignals: 0,
    badgeCount: 0,
  };
  if (brainStateRes.status === "fulfilled" && brainStateRes.value) {
    const bProposals = Array.isArray(brainStateRes.value.proposals)
      ? brainStateRes.value.proposals
      : [];
    const bSignals = Array.isArray(brainStateRes.value.signals)
      ? brainStateRes.value.signals
      : [];
    const pendingProposals = bProposals.filter(
      (p) => String(p.status || "").toLowerCase() === "pending",
    ).length;
    const openSignals = bSignals.filter((s) => {
      const st = String(s.status || "open").toLowerCase();
      return st === "open" || st === "active" || st === "new";
    }).length;
    brainSummary = {
      pendingProposals,
      openSignals,
      badgeCount: pendingProposals + openSignals,
    };
  }

  const payload: HqDashboardResponse = {
    ok: Object.keys(errors).length < 12,
    fetchedAt: new Date().toISOString(),
    overview,
    tasks,
    proposals,
    prs,
    repos,
    tickets,
    emails,
    leads,
    jobs,
    lessons,
    performance,
    skills,
    automations,
    financeMedia,
    brainSummary,
    errors,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
