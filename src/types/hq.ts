export type HqDevopsStatus = "healthy" | "warning" | "critical" | string;

export interface HqOverview {
  active_projects: number;
  monthly_income: number;
  monthly_expense: number;
  active_mrr: number;
  active_clients: number;
  total_leads: number;
  hot_leads: number;
  open_tasks: number;
  open_tickets: number;
  pending_rd: number;
  open_prs: number;
  synced_repos: number;
  total_lessons: number;
  devops_status: HqDevopsStatus;
  ram_used_pct: number;
  disk_used_pct: number;
}

export type HqTaskStatus = "todo" | "in_progress" | "done";
export type HqTaskPriority = "critical" | "high" | "medium" | "low" | string;

export interface HqTask {
  id: string | number;
  source_dept: string;
  project_name: string;
  title: string;
  description: string;
  priority: HqTaskPriority;
  status: HqTaskStatus;
  created_at: string;
}

export type HqProposalDecision = "approved" | "rejected" | "deferred";
export type HqProposalStatus = "pending" | "approved" | "rejected" | "deferred" | string;

export interface HqProposal {
  id: string | number;
  title: string;
  category: string;
  target_project: string;
  opportunity_summary: string;
  execution_plan: string;
  estimated_impact: string;
  status: HqProposalStatus;
  created_at: string;
}

export interface HqPr {
  id: string | number;
  repo_full_name: string;
  branch_name: string;
  pr_number: number;
  pr_url: string;
  title: string;
  summary: string;
  files_changed: string[] | number;
  validation_notes: string;
  source_type: string;
  source_id: string | number;
  status: string;
  created_at: string;
}

export interface HqRepo {
  id: string | number;
  repo_full_name: string;
  repo_name: string;
  primary_language: string;
  file_count: number;
  last_scanned_at: string | null;
  last_audited_at: string | null;
  architecture_summary: string;
}

export interface HqTicket {
  id: string | number;
  ticket_code: string;
  project_name: string;
  client_name: string;
  subject: string;
  priority: "P1" | "P2" | "P3" | "P4" | string;
  status: string;
  sla_due_at: string | null;
  created_at: string;
}

export interface HqDashboardResponse {
  ok: boolean;
  fetchedAt: string;
  overview: HqOverview | null;
  tasks: HqTask[];
  proposals: HqProposal[];
  prs: HqPr[];
  repos: HqRepo[];
  tickets: HqTicket[];
  errors: Record<string, string>;
}

