import mongoose, { Schema, model, models } from "mongoose";

export interface IPortfolioMetric {
  label: string;
  value: string;
  sub?: string;
}

export interface IPortfolioDocument {
  slug: string;
  company: string;
  title: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  architectureStack: string[];
  relatedProductSlug?: string;
  metrics: IPortfolioMetric[];
  quote?: string;
  author?: string;
  websiteUrl?: string;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PortfolioSchema = new Schema<IPortfolioDocument>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    company: { type: String, required: true },
    title: { type: String, required: true },
    industry: { type: String, required: true },
    summary: { type: String, required: true },
    challenge: { type: String, default: "" },
    solution: { type: String, required: true },
    architectureStack: { type: [String], default: [] },
    relatedProductSlug: { type: String },
    metrics: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: String, required: true },
          sub: { type: String, default: "" },
        },
      ],
      default: [],
    },
    quote: { type: String },
    author: { type: String },
    websiteUrl: { type: String },
    isPublished: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Portfolio =
  models.Portfolio || model<IPortfolioDocument>("Portfolio", PortfolioSchema);

