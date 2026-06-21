import type { Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Rider } from "../models/Rider.js";
import { Restaurant } from "../models/Restaurant.js";
import { Order } from "../models/Order.js";
import { Coupon } from "../models/Coupon.js";
import { Category } from "../models/Category.js";
import type { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess, sendCreated, sendPaginated } from "../utils/api-response.js";
import { getPaginationOptions } from "../utils/pagination.js";

// ============================================================
// Admin Controller
// ============================================================

/** Dashboard stats */
export async function getDashboardStats(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      ordersToday,
      revenueResult,
      revenueTodayResult,
      activeRiders,
      registeredUsers,
      totalRestaurants,
      pendingRiders,
      pendingRestaurants,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { status: "delivered" } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { status: "delivered", createdAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Rider.countDocuments({ isAvailable: true, isApproved: true }),
      User.countDocuments({ role: "user" }),
      Restaurant.countDocuments({ isApproved: true }),
      Rider.countDocuments({ isApproved: false }),
      Restaurant.countDocuments({ isApproved: false }),
    ]);

    sendSuccess(res, {
      totalOrders,
      ordersToday,
      totalRevenue: revenueResult[0]?.total || 0,
      revenueToday: revenueTodayResult[0]?.total || 0,
      activeRiders,
      registeredUsers,
      totalRestaurants,
      pendingApprovals: {
        riders: pendingRiders,
        restaurants: pendingRestaurants,
      },
    });
  } catch (error) {
    next(error);
  }
}

/** List users */
export async function listUsers(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const { search } = req.query;

    const filter: any = { role: "user" };
    if (search) {
      filter.$or = [
        { name: new RegExp(search as string, "i") },
        { phone: new RegExp(search as string, "i") },
        { email: new RegExp(search as string, "i") },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    sendPaginated(res, users, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Ban/Unban user */
export async function toggleUserBan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw ApiError.notFound("User not found");
    user.isActive = !user.isActive;
    await user.save();
    sendSuccess(res, user, `User ${user.isActive ? "unbanned" : "banned"}`);
  } catch (error) {
    next(error);
  }
}

/** List riders */
export async function listRiders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const { approved, search } = req.query;

    const filter: any = {};
    if (approved !== undefined) filter.isApproved = approved === "true";
    if (search) {
      filter.$or = [
        { name: new RegExp(search as string, "i") },
        { phone: new RegExp(search as string, "i") },
      ];
    }

    const [riders, total] = await Promise.all([
      Rider.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Rider.countDocuments(filter),
    ]);

    sendPaginated(res, riders, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Approve/Reject rider */
export async function approveRider(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { approved } = req.body;
    const rider = await Rider.findByIdAndUpdate(
      req.params.id,
      { isApproved: approved !== false },
      { new: true }
    );
    if (!rider) throw ApiError.notFound("Rider not found");
    sendSuccess(res, rider, `Rider ${rider.isApproved ? "approved" : "rejected"}`);
  } catch (error) {
    next(error);
  }
}

/** List restaurants */
export async function listRestaurants(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const { approved, search } = req.query;

    const filter: any = {};
    if (approved !== undefined) filter.isApproved = approved === "true";
    if (search) {
      filter.$or = [
        { name: new RegExp(search as string, "i") },
        { city: new RegExp(search as string, "i") },
      ];
    }

    const [restaurants, total] = await Promise.all([
      Restaurant.find(filter)
        .select("-owner.password -refreshToken")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Restaurant.countDocuments(filter),
    ]);

    sendPaginated(res, restaurants, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Approve restaurant */
export async function approveRestaurant(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { approved } = req.body;
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { isApproved: approved !== false },
      { new: true }
    ).select("-owner.password -refreshToken");
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    sendSuccess(res, restaurant, `Restaurant ${restaurant.isApproved ? "approved" : "rejected"}`);
  } catch (error) {
    next(error);
  }
}

/** Create restaurant (admin) */
export async function createRestaurant(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { owner, ...restaurantData } = req.body;
    const hashedPassword = await bcrypt.hash(owner.password, 12);

    const restaurant = await Restaurant.create({
      ...restaurantData,
      owner: { ...owner, password: hashedPassword },
      isApproved: true, // Admin-created = auto-approved
    });

    sendCreated(res, {
      _id: restaurant._id,
      name: restaurant.name,
      owner: { name: restaurant.owner.name, email: restaurant.owner.email },
    });
  } catch (error) {
    next(error);
  }
}

/** List all orders (admin) */
export async function listOrders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const { status, startDate, endDate } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate as string);
      if (endDate) filter.createdAt.$lte = new Date(endDate as string);
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", "name phone")
        .populate("restaurantId", "name")
        .populate("riderId", "name phone"),
      Order.countDocuments(filter),
    ]);

    sendPaginated(res, orders, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Assign rider to order manually */
export async function assignRider(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { riderId } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw ApiError.notFound("Order not found");

    const rider = await Rider.findById(riderId);
    if (!rider) throw ApiError.notFound("Rider not found");
    if (!rider.isApproved) throw ApiError.badRequest("Rider not approved");

    order.riderId = rider._id as any;
    if (order.status === "ready") {
      order.status = "picked";
      order.statusTimeline.push({ status: "picked", time: new Date() });
    }
    await order.save();
    sendSuccess(res, order, "Rider assigned");
  } catch (error) {
    next(error);
  }
}

/** CRUD Coupons */
export async function createCoupon(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const coupon = await Coupon.create(req.body);
    sendCreated(res, coupon);
  } catch (error) {
    next(error);
  }
}

export async function listCoupons(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    sendSuccess(res, coupons);
  } catch (error) {
    next(error);
  }
}

export async function updateCoupon(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) throw ApiError.notFound("Coupon not found");
    sendSuccess(res, coupon, "Coupon updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteCoupon(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) throw ApiError.notFound("Coupon not found");
    sendSuccess(res, null, "Coupon deleted");
  } catch (error) {
    next(error);
  }
}

/** CRUD Categories */
export async function createCategory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const category = await Category.create(req.body);
    sendCreated(res, category);
  } catch (error) {
    next(error);
  }
}

export async function listCategories(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    sendSuccess(res, categories);
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) throw ApiError.notFound("Category not found");
    sendSuccess(res, category, "Category updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await Category.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, "Category deleted");
  } catch (error) {
    next(error);
  }
}

/** Payouts management */
export async function listPayouts(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const riders = await Rider.find({
      "withdrawalRequests.status": "pending",
    }).select("name phone earnings withdrawalRequests");
    sendSuccess(res, riders);
  } catch (error) {
    next(error);
  }
}

export async function approveWithdrawal(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { riderId, requestId, approved } = req.body;
    const rider = await Rider.findById(riderId);
    if (!rider) throw ApiError.notFound("Rider not found");

    const request = (rider.withdrawalRequests as any).id(requestId);
    if (!request) throw ApiError.notFound("Withdrawal request not found");

    request.status = approved ? "approved" : "rejected";
    request.processedAt = new Date();

    if (approved) {
      rider.earnings.total -= request.amount;
    }

    await rider.save();
    sendSuccess(res, rider.withdrawalRequests, `Withdrawal ${approved ? "approved" : "rejected"}`);
  } catch (error) {
    next(error);
  }
}

/** Update restaurant commission */
export async function updateCommission(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { commission } = req.body;
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { commission },
      { new: true }
    ).select("-owner.password");
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    sendSuccess(res, restaurant, "Commission updated");
  } catch (error) {
    next(error);
  }
}

/** Revenue analytics */
export async function getAnalytics(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { period = "7d" } = req.query;
    const days = period === "30d" ? 30 : period === "90d" ? 90 : 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const revenueByDay = await Order.aggregate([
      {
        $match: {
          status: "delivered",
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const ordersByStatus = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    sendSuccess(res, { revenueByDay, ordersByStatus });
  } catch (error) {
    next(error);
  }
}
