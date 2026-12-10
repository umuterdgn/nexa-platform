import mongoose, { Schema, model, models } from "mongoose";

export type LeadStatusType =
  | "NEW"
  | "CONTACTED"
  | "EMAILED"
  | "MEETING_SET"
  | "CLOSED"
  | "LOST";

export interface ILeadDocument {
  name?: string;
  company?: string;
  companyName?: string;
  jobTitle?: string;
  email: string;
  phone?: string;
  requestedProduct?: string;
  campaignType?: string;
  productSlug?: string;
  productTitle?: string;
  budget?: string;
  message?: string;
  notes?: string;
  status: LeadStatusType;
  source: string;
  lastEmailedAt?: Date;
  emailCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILeadDocument>(
  {
    name: { type: String },
    company: { type: String },
    companyName: { type: String },
    jobTitle: { type: String },
    email: { type: String, required: true, index: true },
    phone: { type: String },
    requestedProduct: { type: String },
    campaignType: { type: String },
    productSlug: { type: String },
    productTitle: { type: String },
    budget: { type: String },
    message: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: ["NEW", "CONTACTED", "EMAILED", "MEETING_SET", "CLOSED", "LOST"],
      default: "NEW",
      index: true,
    },
    source: { type: String, default: "Web Formu" },
    lastEmailedAt: { type: Date },
    emailCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

LeadSchema.index({ status: 1, createdAt: -1 });

export const Lead = models.Lead || model<ILeadDocument>("Lead", LeadSchema);

