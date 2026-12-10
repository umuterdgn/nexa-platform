import { getLeads } from "@/lib/content-store";
import { LeadsListClient } from "./LeadsListClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const leads = await getLeads();
  return <LeadsListClient initialLeads={leads} />;
}
