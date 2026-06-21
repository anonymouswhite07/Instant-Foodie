import type { Request, Response, NextFunction } from "express";
import { Coupon } from "../models/Coupon.js";
import { ApiError } from "../utils/api-error.js";

/** Validate coupon code */
export async function validateCoupon(req: Request, res: Response, next: NextFunction) {
  try {
    const code = (req.params.code as string || "").toUpperCase().trim();
    if (!code) {
      throw ApiError.badRequest("Coupon code is required");
    }

    const coupon = await Coupon.findOne({ code, isActive: true });
    if (!coupon) {
      throw ApiError.notFound("Coupon code is invalid or expired");
    }

    // Check expiry
    if (new Date(coupon.expiryDate) < new Date()) {
      throw ApiError.badRequest("Coupon code has expired");
    }

    // Check usage limits
    if (coupon.usedCount >= coupon.usageLimit) {
      throw ApiError.badRequest("Coupon usage limit exceeded");
    }

    res.status(200).json({
      success: true,
      coupon,
    });
  } catch (error) {
    next(error);
  }
}
