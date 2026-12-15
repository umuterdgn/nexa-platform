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
  ] = await Promise.allSettled([
    hqVpsFetch<{ ok: boolean; overview: HqOverview }>("/hq/overview"),
    hqVpsFetch<{ ok: boolean; tasks: HqTask[] }>("/hq/tasks"),
    hqVpsFetch<{ ok: boolean; proposals: HqProposal[] }>("/hq/proposals"),
    hqVpsFetch<{ ok: boolean; prs: HqPr[] }>("/hq/prs"),
    hqVpsFetch<{ ok: boolean; repos: HqRepo[] }>("/hq/repos"),
    hqVpsFetch<{ ok: boolean; tickets: HqTicket[] }>("/hq/tickets"),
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

  const payload: HqDashboardResponse = {
    ok: Object.keys(errors).length < 6,
    fetchedAt: new Date().toISOString(),
    overview,
    tasks,
    proposals,
    prs,
    repos,
    tickets,
    errors,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}

