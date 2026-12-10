import mongoose, { Schema, model, models } from "mongoose";

export type CmsContentType = "BLOG" | "CASE_STUDY" | "GLOSSARY" | "SOLUTION";

export interface ICmsFaqItem {
  question: string;
  answer: string;
}

export interface ICmsComparisonRow {
  criterion: string;
  traditional: string;
  nexa: string;
}

export interface ICmsStructuredData {
  problemStatement?: string;
  architectureSummary?: string;
  comparisonTable?: ICmsComparisonRow[];
  faqs?: ICmsFaqItem[];
  ctaTitle?: string;
  ctaDescription?: string;
  termCategory?: string;
  keyTakeaways?: string[];
}

export interface ICmsContentDocument {
  type: CmsContentType;
  title: string;
  slug: string;
  category?: string;
  content: string;
  excerpt?: string;
  metaTitle?: string;
  metaDescription?: string;
  relatedProductSlug?: string;
  relatedProductName?: string;
  structuredData?: ICmsStructuredData;
  isPublished: boolean;
  coverImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CmsContentSchema = new Schema<ICmsContentDocument>(
  {
    type: {
      type: String,
      enum: ["BLOG", "CASE_STUDY", "GLOSSARY", "SOLUTION"],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, index: true },
    content: { type: String, required: true },
    excerpt: { type: String },
    metaTitle: { type: String },
    metaDescription: { type: String },
    relatedProductSlug: { type: String },
    relatedProductName: { type: String },
    structuredData: { type: Schema.Types.Mixed, default: {} },
    isPublished: { type: Boolean, default: true, index: true },
    coverImage: { type: String },
  },
  { timestamps: true },
);

CmsContentSchema.index({ type: 1, isPublished: 1, createdAt: -1 });

export const CmsContent =
  models.CmsContent || model<ICmsContentDocument>("CmsContent", CmsContentSchema);

