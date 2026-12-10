import mongoose, { Schema, model, models } from "mongoose";

export interface IActiveAddonItem {
  addonId: string;
  featureKey: string;
  quantity: number;
}

export type EntitlementStatus = "ACTIVE" | "SUSPENDED" | "EXPIRED" | "PENDING";
export type SyncStatus = "PENDING" | "SYNCED" | "FAILED" | "SKIPPED";

export interface ITenantEntitlementDocument {
  userId: string;
  tenantId: string;
  productSlug: string;
  planId: string;
  activeAddons: IActiveAddonItem[];
  features: string[];
  quotas: Record<string, number>;
  status: EntitlementStatus;
  expiresAt?: Date;
  lastSyncedAt?: Date;
  syncStatus: SyncStatus;
  syncError?: string;
  lastOrderNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ActiveAddonSchema = new Schema<IActiveAddonItem>(
  {
    addonId: { type: String, required: true },
    featureKey: { type: String, required: true },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false },
);

const TenantEntitlementSchema = new Schema<ITenantEntitlementDocument>(
  {
    userId: { type: String, required: true, index: true },
    tenantId: { type: String, required: true, index: true },
    productSlug: { type: String, required: true, index: true },
    planId: { type: String, required: true },
    activeAddons: { type: [ActiveAddonSchema], default: [] },
    features: { type: [String], default: [] },
    quotas: { type: Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ["ACTIVE", "SUSPENDED", "EXPIRED", "PENDING"],
      default: "ACTIVE",
      index: true,
    },
    expiresAt: { type: Date },
    lastSyncedAt: { type: Date },
    syncStatus: {
      type: String,
      enum: ["PENDING", "SYNCED", "FAILED", "SKIPPED"],
      default: "PENDING",
    },
    syncError: { type: String },
    lastOrderNumber: { type: String },
  },
  { timestamps: true, collection: "tenant_entitlements" },
);

TenantEntitlementSchema.index({ tenantId: 1, productSlug: 1 }, { unique: true });

export const TenantEntitlement =
  models.TenantEntitlement ||
  model<ITenantEntitlementDocument>("TenantEntitlement", TenantEntitlementSchema);

