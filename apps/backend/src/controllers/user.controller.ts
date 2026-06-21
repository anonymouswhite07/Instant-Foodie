import type { Response, NextFunction } from "express";
import { User } from "../models/User.js";
import type { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/api-response.js";

// ============================================================
// User Controller
// ============================================================

/** Get current user profile */
export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) throw ApiError.notFound("User not found");
    sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
}

/** Update user profile */
export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, email, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { ...(name && { name }), ...(email && { email }), ...(avatar && { avatar }) },
      { new: true, runValidators: true }
    );
    if (!user) throw ApiError.notFound("User not found");
    sendSuccess(res, user, "Profile updated");
  } catch (error) {
    next(error);
  }
}

/** Get user addresses */
export async function getAddresses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.user!._id).select("addresses");
    if (!user) throw ApiError.notFound("User not found");
    sendSuccess(res, user.addresses);
  } catch (error) {
    next(error);
  }
}

/** Add a new address */
export async function addAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { label, address, lat, lng, isDefault } = req.body;
    const user = await User.findById(req.user!._id);
    if (!user) throw ApiError.notFound("User not found");

    // If setting as default, unset other defaults
    if (isDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    user.addresses.push({ label, address, lat, lng, isDefault: isDefault || user.addresses.length === 0 });
    await user.save();
    sendSuccess(res, user.addresses, "Address added", 201);
  } catch (error) {
    next(error);
  }
}

/** Delete an address */
export async function deleteAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) throw ApiError.notFound("User not found");

    const addressIndex = user.addresses.findIndex(
      (addr: any) => String(addr._id) === req.params.id
    );
    if (addressIndex === -1) throw ApiError.notFound("Address not found");

    user.addresses.splice(addressIndex, 1);
    await user.save();
    sendSuccess(res, user.addresses, "Address deleted");
  } catch (error) {
    next(error);
  }
}

/** Get user orders */
export async function getUserOrders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { Order } = await import("../models/Order.js");
    const orders = await Order.find({ userId: req.user!._id })
      .sort({ createdAt: -1 })
      .populate("restaurantId", "name logo")
      .limit(50);
    sendSuccess(res, orders);
  } catch (error) {
    next(error);
  }
}

/** Get wallet info */
export async function getWallet(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.user!._id).select("wallet loyaltyPoints");
    if (!user) throw ApiError.notFound("User not found");
    sendSuccess(res, { wallet: user.wallet, loyaltyPoints: user.loyaltyPoints });
  } catch (error) {
    next(error);
  }
}

/** Top up wallet */
export async function topUpWallet(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) throw ApiError.badRequest("Invalid amount");

    const user = await User.findById(req.user!._id);
    if (!user) throw ApiError.notFound("User not found");

    user.wallet.balance += amount;
    user.wallet.transactions.push({
      type: "credit",
      amount,
      description: "Wallet top-up",
      createdAt: new Date(),
    });
    await user.save();
    sendSuccess(res, { balance: user.wallet.balance }, "Wallet topped up");
  } catch (error) {
    next(error);
  }
}

/** Update FCM token */
export async function updateFcmToken(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { fcmToken } = req.body;
    await User.findByIdAndUpdate(req.user!._id, { fcmToken });
    sendSuccess(res, null, "FCM token updated");
  } catch (error) {
    next(error);
  }
}
