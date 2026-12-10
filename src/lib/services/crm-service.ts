import { connectMongoDB } from "@/lib/mongodb";
import { Lead } from "@/models/Lead";
import { Quote } from "@/models/Quote";

export type LeadStage =
  | "NEW"
  | "CONTACTED"
  | "EMAILED"
  | "MEETING_SET"
  | "CLOSED"
  | "LOST";

export type LeadStatus = LeadStage;
export type CrmStage = LeadStage;

export function normalizeLeadStatus(raw?: string | null): LeadStage {
  const s = String(raw || "NEW").toUpperCase().trim();
  if (s === "CONTACTED" || s === "IN_PROGRESS" || s === "GORUSULDU") return "CONTACTED";
  if (s === "EMAILED" || s === "MAIL_ATILDI") return "EMAILED";
  if (s === "MEETING_SET" || s === "TOPLANTI") return "MEETING_SET";
  if (s === "CLOSED" || s === "WON" || s === "SATIS") return "CLOSED";
  if (s === "LOST" || s === "KAYBEDILDI") return "LOST";
  return "NEW";
}

export interface CrmLeadRecord {
  id: string;
  name: string;
  company: string;
  companyName?: string | null;
  jobTitle?: string | null;
  email: string;
  phone?: string | null;
  campaignType: string;
  requestedProduct?: string | null;
  productSlug?: string | null;
  productTitle?: string | null;
  budget?: string | null;
  message?: string | null;
  notes?: string | null;
  status: LeadStage;
  source: string;
  lastEmailedAt?: string | null;
  emailCount: number;
  createdAt: string;
  _origin?: "lead" | "quote";
}

export type CrmLead = CrmLeadRecord;

function mapQuoteStatusToLeadStage(raw?: string): LeadStage {
  const s = String(raw || "").toLowerCase();
  if (s === "onaylandi" || s === "closed") return "CLOSED";
  if (s === "incelendi" || s === "contacted") return "CONTACTED";
  if (s === "emailed") return "EMAILED";
  if (s === "meeting_set") return "MEETING_SET";
  if (s === "lost" || s === "iptal") return "LOST";
  return "NEW";
}

function mapLeadStageToQuoteStatus(stage: LeadStage): string {
  switch (stage) {
    case "CLOSED":
      return "onaylandi";
    case "CONTACTED":
    case "EMAILED":
    case "MEETING_SET":
      return "incelendi";
    case "LOST":
      return "iptal";
    default:
      return "bekliyor";
  }
}

/**
 * MongoDB'den (Lead + Quote koleksiyonları) TÜM gerçek CRM kayıtlarını çeker.
 * Mock veya sahte veri KESİNLİKLE döndürülmez; boşsa [] döner.
 */
export async function getAllCrmLeads(statusFilter?: string): Promise<CrmLeadRecord[]> {
  try {
    await connectMongoDB();

    const [dbLeads, dbQuotes] = await Promise.all([
      Lead.find({}).sort({ createdAt: -1 }).lean().catch(() => []),
      Quote.find({}).sort({ createdAt: -1 }).lean().catch(() => []),
    ]);

    const mappedLeads: CrmLeadRecord[] = (dbLeads as any[]).map((l) => ({
      id: String(l._id),
      name: l.name || l.email?.split("@")[0] || "İsimsiz",
      company: l.company || l.companyName || "Kurumsal Şirket",
      jobTitle: l.jobTitle || null,
      email: l.email || "",
      phone: l.phone || null,
      campaignType: l.campaignType || l.requestedProduct || l.productTitle || "Genel",
      requestedProduct: l.requestedProduct || l.campaignType || l.productTitle || "Genel",
      productSlug: l.productSlug || null,
      productTitle: l.productTitle || l.requestedProduct || null,
      budget: l.budget || null,
      message: l.message || null,
      notes: l.notes || null,
      status: (l.status as LeadStage) || "NEW",
      source: l.source || "Web Formu",
      lastEmailedAt: l.lastEmailedAt ? new Date(l.lastEmailedAt).toISOString() : null,
      emailCount: Number(l.emailCount || 0),
      createdAt: l.createdAt ? new Date(l.createdAt).toISOString() : new Date().toISOString(),
      _origin: "lead",
    }));

    const mappedQuotes: CrmLeadRecord[] = (dbQuotes as any[]).map((q) => ({
      id: `quote_${String(q._id)}`,
      name: q.name || "Müşteri",
      company: "Teklif Talebi",
      jobTitle: null,
      email: q.email || "",
      phone: q.phone || null,
      campaignType: "Kurumsal Teklif",
      requestedProduct: "Kurumsal Teklif",
      productSlug: null,
      productTitle: "Teklif Formu",
      budget: null,
      message: q.details || null,
      notes: null,
      status: mapQuoteStatusToLeadStage(q.status),
      source: "Teklif Formu (Web)",
      lastEmailedAt: null,
      emailCount: 0,
      createdAt: q.createdAt ? new Date(q.createdAt).toISOString() : new Date().toISOString(),
      _origin: "quote",
    }));

    const all = [...mappedLeads, ...mappedQuotes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    if (statusFilter && statusFilter !== "ALL") {
      return all.filter((l) => l.status === statusFilter);
    }

    return all;
  } catch (err) {
    console.error("[CRM Service] MongoDB okuma hatası:", err);
    return [];
  }
}

/**
 * Tek bir Lead veya Quote kaydını ID ile getirir.
 */
export async function findCrmLeadById(id: string): Promise<CrmLeadRecord | null> {
  try {
    await connectMongoDB();
    if (id.startsWith("quote_")) {
      const rawId = id.replace("quote_", "");
      const q: any = await Quote.findById(rawId).lean();
      if (!q) return null;
      return {
        id,
        name: q.name || "Müşteri",
        company: "Teklif Talebi",
        jobTitle: null,
        email: q.email || "",
        phone: q.phone || null,
        campaignType: "Kurumsal Teklif",
        requestedProduct: "Kurumsal Teklif",
        productSlug: null,
        productTitle: "Teklif Formu",
        budget: null,
        message: q.details || null,
        notes: null,
        status: mapQuoteStatusToLeadStage(q.status),
        source: "Teklif Formu (Web)",
        lastEmailedAt: null,
        emailCount: 0,
        createdAt: q.createdAt ? new Date(q.createdAt).toISOString() : new Date().toISOString(),
        _origin: "quote",
      };
    }

    const l: any = await Lead.findById(id).lean();
    if (!l) return null;

    return {
      id: String(l._id),
      name: l.name || l.email?.split("@")[0] || "İsimsiz",
      company: l.company || l.companyName || "Kurumsal Şirket",
      jobTitle: l.jobTitle || null,
      email: l.email || "",
      phone: l.phone || null,
      campaignType: l.campaignType || l.requestedProduct || l.productTitle || "Genel",
      requestedProduct: l.requestedProduct || l.campaignType || l.productTitle || "Genel",
      productSlug: l.productSlug || null,
      productTitle: l.productTitle || l.requestedProduct || null,
      budget: l.budget || null,
      message: l.message || null,
      notes: l.notes || null,
      status: (l.status as LeadStage) || "NEW",
      source: l.source || "Web Formu",
      lastEmailedAt: l.lastEmailedAt ? new Date(l.lastEmailedAt).toISOString() : null,
      emailCount: Number(l.emailCount || 0),
      createdAt: l.createdAt ? new Date(l.createdAt).toISOString() : new Date().toISOString(),
      _origin: "lead",
    };
  } catch (err) {
    console.error("[CRM Service] findCrmLeadById hatası:", err);
    return null;
  }
}

/**
 * Lead veya Quote durumunu MongoDB'de günceller.
 */
export async function updateLeadStage(
  id: string,
  status: LeadStage,
  extras?: {
    notes?: string;
    incrementEmailCount?: boolean;
    lastEmailedAt?: Date;
  },
): Promise<CrmLeadRecord | null> {
  try {
    await connectMongoDB();
    if (id.startsWith("quote_")) {
      const rawId = id.replace("quote_", "");
      await Quote.findByIdAndUpdate(rawId, {
        status: mapLeadStageToQuoteStatus(status),
      });
      return findCrmLeadById(id);
    }

    const updateDoc: Record<string, any> = { status };
    if (extras?.notes !== undefined) updateDoc.notes = extras.notes;
    if (extras?.lastEmailedAt) updateDoc.lastEmailedAt = extras.lastEmailedAt;

    const mongoUpdate: Record<string, any> = { $set: updateDoc };
    if (extras?.incrementEmailCount) {
      mongoUpdate.$inc = { emailCount: 1 };
    }

    await Lead.findByIdAndUpdate(id, mongoUpdate);
    return findCrmLeadById(id);
  } catch (err) {
    console.error("[CRM Service] updateLeadStage hatası:", err);
    return null;
  }
}

/**
 * Yeni CRM Lead'i MongoDB'ye ekler.
 */
export async function createCrmLead(data: {
  name: string;
  company?: string;
  companyName?: string;
  jobTitle?: string;
  email: string;
  phone?: string;
  campaignType?: string;
  requestedProduct?: string;
  productSlug?: string;
  productTitle?: string;
  budget?: string;
  message?: string;
  notes?: string;
  source?: string;
  status?: LeadStage;
}): Promise<CrmLeadRecord> {
  await connectMongoDB();
  const resolvedCompany = data.company || data.companyName || "Kurumsal Şirket";
  const created: any = await Lead.create({
    name: data.name,
    company: resolvedCompany,
    companyName: resolvedCompany,
    jobTitle: data.jobTitle || null,
    email: data.email,
    phone: data.phone || null,
    campaignType: data.campaignType || data.requestedProduct || "Nexa ERP",
    requestedProduct: data.requestedProduct || data.campaignType || "Nexa ERP",
    productSlug: data.productSlug || null,
    productTitle: data.productTitle || data.requestedProduct || null,
    budget: data.budget || null,
    message: data.message || null,
    notes: data.notes || null,
    source: data.source || "Manuel",
    status: data.status ? normalizeLeadStatus(data.status) : "NEW",
    emailCount: 0,
  });

  return {
    id: String(created._id),
    name: created.name || created.email,
    company: created.company || "Kurumsal Şirket",
    jobTitle: created.jobTitle || null,
    email: created.email,
    phone: created.phone || null,
    campaignType: created.campaignType || "Nexa ERP",
    requestedProduct: created.requestedProduct || "Nexa ERP",
    productSlug: created.productSlug || null,
    productTitle: created.productTitle || null,
    budget: created.budget || null,
    message: created.message || null,
    notes: created.notes || null,
    status: (created.status as LeadStage) || "NEW",
    source: created.source || "Manuel",
    lastEmailedAt: null,
    emailCount: 0,
    createdAt: created.createdAt ? new Date(created.createdAt).toISOString() : new Date().toISOString(),
    _origin: "lead",
  };
}

/**
 * CRM Lead veya Quote kaydını siler.
 */
export async function deleteCrmLead(id: string): Promise<boolean> {
  try {
    await connectMongoDB();
    if (id.startsWith("quote_")) {
      const rawId = id.replace("quote_", "");
      await Quote.findByIdAndDelete(rawId);
      return true;
    }
    await Lead.findByIdAndDelete(id);
    return true;
  } catch (err) {
    console.error("[CRM Service] deleteCrmLead hatası:", err);
    return false;
  }
}
