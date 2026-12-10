import mongoose, { Schema, model, models } from "mongoose";
import type { BillingCycle, ProductType } from "@/types/product";

export interface IProductPricing {
  monthly?: number;
  yearly?: number;
  oneTime?: number;
  discountMonthly?: number;
  discountYearly?: number;
  discountOneTime?: number;
  currency: "TRY" | "USD" | "EUR";
}

export interface IProductUsageQuotas {
  maxUsers?: number;
  maxTransactions?: number;
}

export interface IProductHeroMetric {
  value: string;
  label: string;
}

export interface IProductFeatureDetail {
  title: string;
  description: string;
  icon?: string;
}

export interface IProductPlan {
  id: string;
  tier: "BASIC" | "PRO" | "ENTERPRISE";
  name: string;
  badge?: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  isPopular?: boolean;
  features: string[];
  maxUsers: number;
  storageGb: number;
}

export interface IProductAddon {
  id: string;
  key: string;
  title: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  iconName?: string;
}

export interface IProductDocument {
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  badge?: string;
  category: string;
  pricingType: "SUBSCRIPTION" | "ONE_TIME" | "QUOTE_BASED";
  seoTitle?: string;
  seoDescription?: string;
  type: ProductType;
  businessId?: mongoose.Types.ObjectId;
  panelUrl?: string;
  ssoUrl?: string;
  provisioningApiUrl?: string;
  webhookSyncUrl?: string;
  webhookSecret?: string;
  features?: string[];
  featureDetails?: IProductFeatureDetail[];
  heroMetrics?: IProductHeroMetric[];
  plans?: IProductPlan[];
  addons?: IProductAddon[];
  pricing: IProductPricing;
  /** Geriye dönük uyumluluk */
  price?: number;
  discountPrice?: number;
  durationDays?: number;
  salesCount?: number;
  requiredFields?: string[];
  usageQuotas?: IProductUsageQuotas;
  isActive?: boolean;
  sortOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

const PricingSchema = new Schema<IProductPricing>(
  {
    monthly: { type: Number },
    yearly: { type: Number },
    oneTime: { type: Number },
    discountMonthly: { type: Number },
    discountYearly: { type: Number },
    discountOneTime: { type: Number },
    currency: {
      type: String,
      enum: ["TRY", "USD", "EUR"],
      default: "TRY",
    },
  },
  { _id: false },
);

const UsageQuotasSchema = new Schema<IProductUsageQuotas>(
  {
    maxUsers: { type: Number },
    maxTransactions: { type: Number },
  },
  { _id: false },
);

const ProductPlanSchema = new Schema<IProductPlan>(
  {
    id: { type: String, required: true },
    tier: { type: String, enum: ["BASIC", "PRO", "ENTERPRISE"], default: "BASIC" },
    name: { type: String, required: true },
    badge: { type: String },
    description: { type: String },
    monthlyPrice: { type: Number, default: 0 },
    yearlyPrice: { type: Number, default: 0 },
    currency: { type: String, default: "TRY" },
    isPopular: { type: Boolean, default: false },
    features: { type: [String], default: [] },
    maxUsers: { type: Number, default: 5 },
    storageGb: { type: Number, default: 10 },
  },
  { _id: false },
);

const ProductAddonSchema = new Schema<IProductAddon>(
  {
    id: { type: String, required: true },
    key: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    monthlyPrice: { type: Number, default: 0 },
    yearlyPrice: { type: Number, default: 0 },
    iconName: { type: String },
  },
  { _id: false },
);

const ProductSchema = new Schema<IProductDocument>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    tagline: { type: String },
    description: { type: String, required: true },
    badge: { type: String },
    category: { type: String, default: "İnşaat & ERP" },
    pricingType: {
      type: String,
      enum: ["SUBSCRIPTION", "ONE_TIME", "QUOTE_BASED"],
      default: "SUBSCRIPTION",
    },
    seoTitle: { type: String },
    seoDescription: { type: String },
    type: { type: String, enum: ["saas", "service"], default: "saas" },
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: false,
      index: true,
    },
    panelUrl: { type: String },
    ssoUrl: { type: String },
    provisioningApiUrl: { type: String },
    webhookSyncUrl: { type: String },
    webhookSecret: { type: String },
    features: { type: [String], default: [] },
    featureDetails: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, default: "" },
          icon: { type: String },
        },
      ],
      default: [],
    },
    heroMetrics: {
      type: [
        {
          value: { type: String, required: true },
          label: { type: String, required: true },
        },
      ],
      default: [],
    },
    plans: { type: [ProductPlanSchema], default: [] },
    addons: { type: [ProductAddonSchema], default: [] },
    pricing: { type: PricingSchema, default: () => ({ currency: "TRY" }) },
    price: { type: Number },
    discountPrice: { type: Number, default: 0 },
    durationDays: { type: Number, default: 30 },
    salesCount: { type: Number, default: 0 },
    requiredFields: { type: [String], default: [] },
    usageQuotas: { type: UsageQuotasSchema, default: {} },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

ProductSchema.index({ type: 1, isActive: 1 });
ProductSchema.index({ category: 1, isActive: 1 });

export type { BillingCycle };

export const Product =
  models.Product || model<IProductDocument>("Product", ProductSchema);
