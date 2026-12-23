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
  active_jobs?: number;
  active_skills?: number;
  total_skills?: number;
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
  project_name?: string | null;
  linked_project?: string | null;
  is_linked?: boolean;
  is_hidden_product?: boolean;
  visibility?: string;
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

export interface HqEmail {
  id: string | number;
  direction: "outbound" | "inbound" | string;
  project_name: string;
  company_name: string;
  contact_email: string;
  from_email: string;
  subject: string;
  body: string;
  status: string;
  created_at: string;
}

export interface HqLead {
  id: string | number;
  company_name?: string;
  name?: string;
  contact_name?: string;
  email?: string;
  contact_email?: string;
  phone?: string | null;
  contact_phone?: string | null;
  project_name?: string;
  source?: string;
  score?: number;
  stage?: string;
  status?: string;
  created_at?: string;
}

export type HqJobType = "sync_github" | "scan_repo" | "audit_repo" | "develop";

export interface HqJob {
  id: string | number;
  job_type: HqJobType | string;
  repo_full_name: string | null;
  title: string | null;
  instructions: string | null;
  source_type: string | null;
  status: "pending" | "running" | "done" | "failed" | string;
  error_text: string | null;
  result_json: unknown;
  created_at: string;
  updated_at: string;
}

export interface HqLesson {
  id: string | number;
  dept: string;
  lesson_type: string;
  project_name: string | null;
  lesson_text: string;
  created_at: string;
}

export interface HqPerformance {
  dept?: string;
  metric?: string;
  score?: number;
  summary?: string;
  [key: string]: unknown;
}

export interface HqSkill {
  id: string | number;
  skill_key: string;
  name: string;
  dept: string;
  source_repo: string;
  install_status: string;
  description: string;
  sprint: string | number;
  verified_at: string | null;
}

export interface HqAutomationWorkflow {
  id: string | number;
  name: string;
  active: boolean;
  nodes_count: number;
  updated_at: string | null;
}

export interface HqAutomationDraft {
  filename: string;
  name: string;
  node_count: number;
  updated_at: string | null;
}

export interface HqAutomationsData {
  n8n_connected: boolean;
  n8n_note: string;
  workflows: HqAutomationWorkflow[];
  drafts: HqAutomationDraft[];
}

export interface HqLedgerEntry {
  id?: string | number;
  type?: string;
  direction?: string;
  category?: string;
  project_name?: string;
  description?: string;
  amount?: number;
  currency?: string;
  date?: string;
  created_at?: string;
}

export interface HqSubscriptionEntry {
  id?: string | number;
  client_name?: string;
  company_name?: string;
  project_name?: string;
  plan_name?: string;
  mrr?: number;
  amount?: number;
  status?: string;
  next_billing_at?: string;
  created_at?: string;
}

export interface HqSocialAccount {
  id?: string | number;
  platform?: string;
  handle?: string;
  account_label?: string;
  account_name?: string;
  account_id?: string;
  project_name?: string;
  status?: string;
  followers?: number;
}

export interface HqRenderItem {
  filename: string;
  size_kb: number;
  created_at: string | null;
}

export interface HqMediaQueueItem {
  id: string | number;
  project_name: string;
  format_type: string;
  theme?: string | null;
  caption?: string | null;
  video_url?: string | null;
  media_urls?: string[] | null;
  pdf_url?: string | null;
  status: string;
  published_platforms?: string[] | string | null;
  created_at: string | null;
}

export interface HqFinanceMediaData {
  ledger: HqLedgerEntry[];
  subscriptions: HqSubscriptionEntry[];
  social_accounts: HqSocialAccount[];
  renders: HqRenderItem[];
  media_queue: HqMediaQueueItem[];
}

export type HqProjectStatus = "active" | "paused" | "archived" | string;

export interface HqProjectStats {
  contents_count?: number;
  leads_count?: number;
  [key: string]: unknown;
}

export interface HqProject {
  id: string | number;
  name: string;
  slug?: string | null;
  category?: string | null;
  status: HqProjectStatus;
  priority_weight?: number | null;
  app_url?: string | null;
  github_repo?: string | null;
  last_commit_sha?: string | null;
  last_scanned_at?: string | null;
  accent_color?: string | null;
  asset_folder?: string | null;
  description?: string | null;
  target_audience?: string | null;
  brand_voice?: string | null;
  keywords?: string | string[] | null;
  target_markets?: (string | { market?: string; country?: string; lang?: string; code?: string })[] | string | null;
  languages?: string[] | null;
  deep_context?: string | null;
  stats?: HqProjectStats | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface HqProjectDetailResponse {
  ok: boolean;
  project: HqProject;
  recent_contents: HqMediaQueueItem[];
  recent_leads: HqLead[];
}

export interface HqVideoTimelineScene {
  type?: string | null;
  badge?: string | null;
  title?: string | null;
  duration_sec?: number | null;
  [key: string]: unknown;
}

export interface HqRenderedVideoResult {
  id?: string | null;
  public_video_url?: string | null;
  duration_sec?: number | null;
  theme?: string | null;
  lang?: string | null;
  timeline?: HqVideoTimelineScene[] | null;
}

export interface HqVideoItem {
  id: string | number;
  render_id?: string | null;
  project_name: string;
  format_type?: string | null;
  theme?: string | null;
  language?: string | null;
  status?: string | null;
  caption?: string | null;
  video_url?: string | null;
  duration_sec?: number | null;
  timeline?: HqVideoTimelineScene[] | null;
  created_at?: string | null;
}

export interface HqVideosResponse {
  ok: boolean;
  videos: HqVideoItem[];
}

export interface HqVideoReviseResponse {
  ok: boolean;
  previous_id?: string | null;
  changes_summary?: string | string[] | null;
  learned_rule?: string | null;
  video?: HqRenderedVideoResult | null;
}

export interface HqBrainToolCall {
  name?: string;
  tool?: string;
  args?: unknown;
  result?: unknown;
}

export interface HqBrainSideEffects {
  memories_added?: number | unknown[];
  lessons_added?: number | unknown[];
  proposals_created?: number | unknown[];
  signals_resolved?: number | unknown[];
  summary?: string[];
  [key: string]: unknown;
}

export interface HqBrainConversation {
  id: string | number;
  session_id?: string;
  role: "user" | "assistant" | "system" | string;
  content?: string;
  message?: string;
  model?: string | null;
  tool_calls?: (string | HqBrainToolCall)[] | null;
  used_tools?: (string | HqBrainToolCall)[] | null;
  side_effects?: HqBrainSideEffects | string[] | null;
  created_at?: string | null;
}

export interface HqBrainProposal {
  id: string | number;
  title: string;
  kind?: string | null;
  dept?: string | null;
  project_name?: string | null;
  summary?: string | null;
  pros_cons?:
    | string
    | {
        pros?: string[] | string;
        cons?: string[] | string;
      }
    | null;
  action_payload?: unknown;
  status: "pending" | "approved" | "rejected" | string;
  decision_note?: string | null;
  execution_result?: unknown;
  created_at?: string | null;
  decided_at?: string | null;
}

export type HqBrainMemoryCategory =
  | "preference"
  | "decision"
  | "rule"
  | "vision"
  | "note"
  | string;

export interface HqBrainMemory {
  id: string | number;
  category: HqBrainMemoryCategory;
  content?: string;
  memory_text?: string;
  title?: string | null;
  importance?: number | string | null;
  source?: string | null;
  created_at?: string | null;
}

export interface HqBrainSignal {
  id: string | number;
  dept?: string | null;
  severity?: "critical" | "high" | "medium" | "low" | string | null;
  project_name?: string | null;
  signal_type?: string | null;
  message: string;
  status?: "open" | "resolved" | "dismissed" | string | null;
  created_at?: string | null;
}

export interface HqBrainStateResponse {
  ok: boolean;
  conversations: HqBrainConversation[];
  proposals: HqBrainProposal[];
  memories: HqBrainMemory[];
  signals: HqBrainSignal[];
}

export interface HqBrainChatResponse {
  ok: boolean;
  model?: string | null;
  reply: string;
  used_tools?: (string | HqBrainToolCall)[];
  tool_calls?: (string | HqBrainToolCall)[];
  side_effects?: HqBrainSideEffects | string[] | null;
}

export interface HqBrainSummary {
  pendingProposals: number;
  openSignals: number;
  badgeCount: number;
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
  emails: HqEmail[];
  leads: HqLead[];
  jobs: HqJob[];
  lessons: HqLesson[];
  performance: HqPerformance[];
  skills: HqSkill[];
  automations: HqAutomationsData;
  financeMedia: HqFinanceMediaData;
  brainSummary?: HqBrainSummary;
  errors: Record<string, string>;
}
