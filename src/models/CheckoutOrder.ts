import mongoose, { Schema, model, models } from "mongoose";

export interface ICheckoutOrderAddon {
  addonId: string;
  slug: string;
  name: string;
  featureKey: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ICheckoutOrderDocument {
  orderNumber: string;
  userId?: string;
  tenantId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  companyName: string;
  productSlug: string;
  productTitle: string;
  planId?: string;
  planTier?: string;
  billingCycle: "MONTHLY" | "YEARLY" | "ONE_TIME";
  isAddonOnly: boolean;
  selectedAddons: ICheckoutOrderAddon[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  createdAt: Date;
  updatedAt: Date;
}

const CheckoutOrderAddonSchema = new Schema<ICheckoutOrderAddon>(
  {
    addonId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    featureKey: { type: String, required: true },
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
  },
  { _id: false },
);

const CheckoutOrderSchema = new Schema<ICheckoutOrderDocument>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String },
    tenantId: { type: String, required: true, index: true },
    customerEmail: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String },
    companyName: { type: String, default: "Kurumsal Müşteri" },
    productSlug: { type: String, required: true, index: true },
    productTitle: { type: String, required: true },
    planId: { type: String },
    planTier: { type: String },
    billingCycle: {
      type: String,
      enum: ["MONTHLY", "YEARLY", "ONE_TIME"],
      default: "YEARLY",
    },
    isAddonOnly: { type: Boolean, default: false },
    selectedAddons: { type: [CheckoutOrderAddonSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    currency: { type: String, default: "TRY" },
    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true, collection: "checkout_orders" },
);

export const CheckoutOrder =
  models.CheckoutOrder ||
  model<ICheckoutOrderDocument>("CheckoutOrder", CheckoutOrderSchema);
