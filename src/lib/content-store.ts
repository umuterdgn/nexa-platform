import { connectMongoDB } from "@/lib/mongodb";
import {
  CmsContent,
  type CmsContentType,
  type ICmsStructuredData,
} from "@/models/CmsContent";
import { Lead } from "@/models/Lead";

export interface ContentRecord {
  id: string;
  type: CmsContentType;
  title: string;
  slug: string;
  category?: string | null;
  content: string;
  excerpt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  relatedProductSlug?: string | null;
  relatedProductName?: string | null;
  structuredData?: ICmsStructuredData | null;
  isPublished: boolean;
  coverImage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadRecord {
  id: string;
  email: string;
  source: string;
  createdAt: string;
}

function serializeContent(doc: any): ContentRecord {
  return {
    id: String(doc._id),
    type: doc.type as CmsContentType,
    title: String(doc.title),
    slug: String(doc.slug),
    category: doc.category || null,
    content: String(doc.content || ""),
    excerpt: doc.excerpt || null,
    metaTitle: doc.metaTitle || null,
    metaDescription: doc.metaDescription || null,
    relatedProductSlug: doc.relatedProductSlug || null,
    relatedProductName: doc.relatedProductName || null,
    structuredData: doc.structuredData || null,
    isPublished: Boolean(doc.isPublished),
    coverImage: doc.coverImage || null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

/**
 * MongoDB `cmscontents` koleksiyonundan içerikleri getirir (Mock fallback yok).
 */
export async function getContents(options?: {
  type?: CmsContentType;
  publishedOnly?: boolean;
  category?: string;
}): Promise<ContentRecord[]> {
  try {
    await connectMongoDB();
    const filter: Record<string, unknown> = {};
    if (options?.type) filter.type = options.type;
    if (options?.publishedOnly) filter.isPublished = true;
    if (options?.category && options.category !== "ALL") filter.category = options.category;

    const docs = await CmsContent.find(filter).sort({ createdAt: -1 }).lean();
    return docs.map(serializeContent);
  } catch (err) {
    console.error("[ContentStore] getContents MongoDB hatası:", err);
    return [];
  }
}

export async function getContentById(id: string): Promise<ContentRecord | null> {
  try {
    await connectMongoDB();
    const doc = await CmsContent.findById(id).lean();
    return doc ? serializeContent(doc) : null;
  } catch (err) {
    console.error("[ContentStore] getContentById hatası:", err);
    return null;
  }
}

export async function getContentBySlug(
  slug: string,
  type?: CmsContentType,
): Promise<ContentRecord | null> {
  try {
    await connectMongoDB();
    const filter: Record<string, unknown> = { slug };
    if (type) filter.type = type;
    const doc = await CmsContent.findOne(filter).lean();
    return doc ? serializeContent(doc) : null;
  } catch (err) {
    console.error("[ContentStore] getContentBySlug hatası:", err);
    return null;
  }
}

export async function createContent(data: {
  type: CmsContentType;
  title: string;
  slug: string;
  category?: string | null;
  content: string;
  excerpt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  relatedProductSlug?: string | null;
  relatedProductName?: string | null;
  structuredData?: ICmsStructuredData | null;
  isPublished?: boolean;
  coverImage?: string | null;
}): Promise<ContentRecord> {
  await connectMongoDB();
  const created = await CmsContent.create({
    type: data.type,
    title: data.title,
    slug: data.slug,
    category: data.category || null,
    content: data.content,
    excerpt: data.excerpt || null,
    metaTitle: data.metaTitle || null,
    metaDescription: data.metaDescription || null,
    relatedProductSlug: data.relatedProductSlug || null,
    relatedProductName: data.relatedProductName || null,
    structuredData: data.structuredData || {},
    isPublished: data.isPublished ?? false,
    coverImage: data.coverImage || null,
  });
  return serializeContent(created);
}

export async function updateContent(
  id: string,
  data: Partial<{
    type: CmsContentType;
    title: string;
    slug: string;
    category: string | null;
    content: string;
    excerpt: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    relatedProductSlug: string | null;
    relatedProductName: string | null;
    structuredData: ICmsStructuredData | null;
    isPublished: boolean;
    coverImage: string | null;
  }>,
): Promise<ContentRecord | null> {
  await connectMongoDB();
  const updated = await CmsContent.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true },
  ).lean();
  return updated ? serializeContent(updated) : null;
}

export async function deleteContent(id: string): Promise<boolean> {
  await connectMongoDB();
  const res = await CmsContent.findByIdAndDelete(id);
  return Boolean(res);
}

export async function saveLead(
  email: string,
  source = "Digitalization_PDF_Report",
): Promise<LeadRecord> {
  await connectMongoDB();
  const existing: any = await Lead.findOne({ email });
  if (existing) {
    existing.source = source;
    await existing.save();
    return {
      id: String(existing._id),
      email: existing.email,
      source: existing.source,
      createdAt: existing.createdAt.toISOString(),
    };
  }
  const created: any = await Lead.create({
    email,
    source,
    status: "NEW",
  });
  return {
    id: String(created._id),
    email: created.email,
    source: created.source,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function getLeads(): Promise<LeadRecord[]> {
  try {
    await connectMongoDB();
    const docs: any[] = await Lead.find({}).sort({ createdAt: -1 }).lean();
    return docs.map((l) => ({
      id: String(l._id),
      email: l.email,
      source: l.source || "Web Formu",
      createdAt: l.createdAt ? new Date(l.createdAt).toISOString() : new Date().toISOString(),
    }));
  } catch (err) {
    console.error("[ContentStore] getLeads MongoDB hatası:", err);
    return [];
  }
}
