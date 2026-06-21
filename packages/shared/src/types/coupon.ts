// ============================================================
// Coupon Types
// ============================================================

export const DISCOUNT_TYPES = ["flat", "percent"] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

export interface Coupon {
  _id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateCouponInput = Omit<Coupon, "_id" | "usedCount" | "createdAt" | "updatedAt">;
