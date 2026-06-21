import type { Response, NextFunction } from "express";
import { Rider } from "../models/Rider.js";
import { Order } from "../models/Order.js";
import type { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/api-response.js";

// ============================================================
// Rider Controller
// ============================================================

/** Get rider profile */
export async function getRiderProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const rider = await Rider.findById(req.user!._id);
    if (!rider) throw ApiError.notFound("Rider not found");
    sendSuccess(res, rider);
  } catch (error) {
    next(error);
  }
}

/** Toggle rider availability */
export async function toggleAvailability(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const rider = await Rider.findById(req.user!._id);
    if (!rider) throw ApiError.notFound("Rider not found");
    if (!rider.isApproved) throw ApiError.forbidden("Rider not yet approved");

    rider.isAvailable = !rider.isAvailable;
    await rider.save();
    sendSuccess(res, { isAvailable: rider.isAvailable }, `Rider is now ${rider.isAvailable ? "online" : "offline"}`);
  } catch (error) {
    next(error);
  }
}

/** Get rider earnings */
export async function getEarnings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const rider = await Rider.findById(req.user!._id).select("earnings withdrawalRequests");
    if (!rider) throw ApiError.notFound("Rider not found");

    // Calculate today's earnings from delivered orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.find({
      riderId: req.user!._id,
      status: "delivered",
      createdAt: { $gte: today },
    });

    const todayEarnings = todayOrders.reduce((sum, order) => sum + order.deliveryFee, 0);

    sendSuccess(res, {
      today: todayEarnings,
      week: rider.earnings.week,
      total: rider.earnings.total,
      withdrawalRequests: rider.withdrawalRequests,
    });
  } catch (error) {
    next(error);
  }
}

/** Update rider location */
export async function updateLocation(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { lat, lng } = req.body;
    await Rider.findByIdAndUpdate(req.user!._id, {
      currentLocation: { lat, lng },
    });
    sendSuccess(res, null, "Location updated");
  } catch (error) {
    next(error);
  }
}

/** Get rider's orders */
export async function getRiderOrders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status } = req.query;
    const filter: any = { riderId: req.user!._id };
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("restaurantId", "name address lat lng")
      .populate("userId", "name phone");
    sendSuccess(res, orders);
  } catch (error) {
    next(error);
  }
}

/** Update rider profile */
export async function updateRiderProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, email, avatar, vehicleType, vehicleNumber } = req.body;
    const rider = await Rider.findByIdAndUpdate(
      req.user!._id,
      {
        ...(name && { name }),
        ...(email && { email }),
        ...(avatar && { avatar }),
        ...(vehicleType && { vehicleType }),
        ...(vehicleNumber && { vehicleNumber }),
      },
      { new: true, runValidators: true }
    );
    if (!rider) throw ApiError.notFound("Rider not found");
    sendSuccess(res, rider, "Profile updated");
  } catch (error) {
    next(error);
  }
}

/** Request withdrawal */
export async function requestWithdrawal(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { amount } = req.body;
    const rider = await Rider.findById(req.user!._id);
    if (!rider) throw ApiError.notFound("Rider not found");

    if (amount <= 0 || amount > rider.earnings.total) {
      throw ApiError.badRequest("Invalid withdrawal amount");
    }

    rider.withdrawalRequests.push({
      amount,
      status: "pending",
      requestedAt: new Date(),
    });
    await rider.save();
    sendSuccess(res, rider.withdrawalRequests, "Withdrawal requested");
  } catch (error) {
    next(error);
  }
}

/** Update FCM token */
export async function updateRiderFcmToken(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { fcmToken } = req.body;
    await Rider.findByIdAndUpdate(req.user!._id, { fcmToken });
    sendSuccess(res, null, "FCM token updated");
  } catch (error) {
    next(error);
  }
}
