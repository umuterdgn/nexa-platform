import mongoose, { Schema, model, models } from "mongoose";

export type AddonType = "MODULE" | "QUOTA" | "CREDIT" | "ONE_TIME_SERVICE";
export type AddonBillingCycle = "RECURRING" | "ONE_TIME";

export interface IAddonDocument {
  name: string;
  slug: string;
  description: string;
  featureKey: string; // ör. "module:3d_bim", "quota:users", "quota:storage_gb", "credit:ai_render", "service:onsite_setup"
  type: AddonType;
  billingCycle: AddonBillingCycle;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  oneTimePrice: number;
  unitLabel: string; // ör. "+5 Kullanıcı", "+100 GB NVMe", "Modül"
  quotaDelta: number; // ör. 5, 100, 0
  productSlugs: string[]; // ör. ["nexa-erp"] veya ["*"]
  includedInPlanIds: string[]; // ör. ["plan-erp-enterprise"]
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const AddonSchema = new Schema<IAddonDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: "" },
    featureKey: { type: String, required: true, trim: true, index: true },
    type: {
      type: String,
      enum: ["MODULE", "QUOTA", "CREDIT", "ONE_TIME_SERVICE"],
      default: "MODULE",
      index: true,
    },
    billingCycle: {
      type: String,
      enum: ["RECURRING", "ONE_TIME"],
      default: "RECURRING",
    },
    monthlyPrice: { type: Number, default: 0 },
    annualMonthlyPrice: { type: Number, default: 0 },
    oneTimePrice: { type: Number, default: 0 },
    unitLabel: { type: String, default: "Modül" },
    quotaDelta: { type: Number, default: 0 },
    productSlugs: { type: [String], default: ["*"] },
    includedInPlanIds: { type: [String], default: [] },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "addons" },
);

AddonSchema.index({ isActive: 1, order: 1 });

export const Addon = models.Addon || model<IAddonDocument>("Addon", AddonSchema);

