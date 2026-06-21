import type { Response, NextFunction } from "express";
import { Order } from "../models/Order.js";
import { MenuItem } from "../models/MenuItem.js";
import { Restaurant } from "../models/Restaurant.js";
import { Coupon } from "../models/Coupon.js";
import { User } from "../models/User.js";
import type { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess, sendCreated, sendPaginated } from "../utils/api-response.js";
import { getPaginationOptions } from "../utils/pagination.js";
import { ORDER_STATUS_FLOW, DEFAULT_DELIVERY_FEE, LOYALTY_POINTS_PER_100 } from "@instant_foodiev1/shared";
import { emitNewOrder, emitOrderUpdate, emitRiderRequest } from "../socket/index.js";

// ============================================================
// Order Controller
// ============================================================

/** Create a new order */
export async function createOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!._id;
    const { restaurantId, items, deliveryAddress, paymentMethod, couponCode } = req.body;

    // Validate restaurant
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    if (!restaurant.isOpen) throw ApiError.badRequest("Restaurant is currently closed");
    if (!restaurant.isApproved) throw ApiError.badRequest("Restaurant not approved");

    // Calculate subtotal from menu items
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem) throw ApiError.notFound(`Menu item ${item.menuItemId} not found`);
      if (!menuItem.isAvailable) throw ApiError.badRequest(`${menuItem.name} is currently unavailable`);

      const itemPrice = menuItem.discountPrice || menuItem.price;
      const addOnsTotal = (item.addOns || []).reduce((sum: number, a: any) => sum + (a.price || 0), 0);
      const lineTotal = (itemPrice + addOnsTotal) * item.qty;
      subtotal += lineTotal;

      orderItems.push({
        menuItemId: menuItem._id,
        name: menuItem.name,
        qty: item.qty,
        price: itemPrice,
        addOns: item.addOns || [],
      });
    }

    // Apply coupon discount
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        expiryDate: { $gt: new Date() },
      });

      if (coupon) {
        if (subtotal < coupon.minOrderValue) {
          throw ApiError.badRequest(`Minimum order value for this coupon is ${coupon.minOrderValue}`);
        }
        if (coupon.usedCount >= coupon.usageLimit) {
          throw ApiError.badRequest("Coupon usage limit exceeded");
        }

        if (coupon.discountType === "flat") {
          discount = coupon.discountValue;
        } else {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
          }
        }

        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const deliveryFee = DEFAULT_DELIVERY_FEE;
    const total = Math.max(0, subtotal + deliveryFee - discount);

    const order = await Order.create({
      userId,
      restaurantId,
      items: orderItems,
      status: "placed",
      statusTimeline: [{ status: "placed", time: new Date() }],
      deliveryAddress,
      payment: {
        method: paymentMethod,
        status: paymentMethod === "cash" ? "pending" : "pending",
      },
      subtotal,
      deliveryFee,
      discount,
      total,
      couponCode: couponCode?.toUpperCase(),
      estimatedTime: restaurant.estimatedDeliveryTime,
    });

    // Award loyalty points
    const loyaltyPoints = Math.floor((total / 100) * LOYALTY_POINTS_PER_100);
    if (loyaltyPoints > 0) {
      await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints } });
    }

    // Populate restaurant and user details before emitting and returning
    await order.populate([
      { path: "restaurantId", select: "name logo address lat lng" },
      { path: "userId", select: "name phone" }
    ]);

    // Emit real-time notification to restaurant & admin
    emitNewOrder(String(restaurantId), order.toObject());

    sendCreated(res, order);
  } catch (error) {
    next(error);
  }
}

/** Get order by ID */
export async function getOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const order = await Order.findById(req.params.id)
      .populate("restaurantId", "name logo address phone")
      .populate("riderId", "name phone currentLocation");

    if (!order) throw ApiError.notFound("Order not found");

    // Verify access
    const userId = req.user!._id;
    const role = req.user!.role as string;
    if (
      (role as any) === "user" && String(order.userId) !== userId &&
      (role as any) !== "admin" &&
      (role as any) !== "restaurant"
    ) {
      throw ApiError.forbidden("Not your order");
    }

    sendSuccess(res, order);
  } catch (error) {
    next(error);
  }
}

/** Update order status */
export async function updateOrderStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw ApiError.notFound("Order not found");

    // Validate role permissions for status transition
    const role = req.user!.role;
    const userId = req.user!._id;

    if (role === "restaurant") {
      if (String(order.restaurantId) !== userId) {
        throw ApiError.forbidden("You can only update orders for your own restaurant");
      }
      const allowedRestaurantStatuses = ["accepted", "preparing", "ready", "cancelled"];
      if (!allowedRestaurantStatuses.includes(status)) {
        throw ApiError.forbidden(`Restaurants are not allowed to set order status to "${status}"`);
      }
    } else if (role === "rider") {
      if (!order.riderId || String(order.riderId) !== userId) {
        throw ApiError.forbidden("You can only update status for orders assigned to you");
      }
      const allowedRiderStatuses = ["picked", "delivered"];
      if (!allowedRiderStatuses.includes(status)) {
        throw ApiError.forbidden(`Riders are not allowed to set order status to "${status}"`);
      }
    } else if (role === "user") {
      if (String(order.userId) !== userId) {
        throw ApiError.forbidden("Not your order");
      }
      if (status !== "cancelled") {
        throw ApiError.forbidden(`Customers are not allowed to set order status to "${status}"`);
      }
    } else if (role !== "admin") {
      throw ApiError.forbidden("Insufficient permissions");
    }

    // Validate status transition
    const allowedTransitions = ORDER_STATUS_FLOW[order.status];
    if (!allowedTransitions || !allowedTransitions.includes(status)) {
      throw ApiError.badRequest(
        `Cannot transition from "${order.status}" to "${status}"`
      );
    }

    order.status = status;
    order.statusTimeline.push({ status, time: new Date() });

    // If delivered, update payment status for cash orders
    if (status === "delivered" && order.payment.method === "cash") {
      order.payment.status = "completed";
    }

    await order.save();

    // Populate related documents for virtual fields and client coordinates
    await order.populate([
      { path: "restaurantId", select: "name logo address lat lng" },
      { path: "userId", select: "name phone" },
      { path: "riderId", select: "name phone currentLocation" }
    ]);

    // Emit real-time status update to all interested parties
    emitOrderUpdate(String(order._id), String(order.restaurantId._id || order.restaurantId), order.toObject());

    // If order is ready, notify available riders
    if (status === "ready" && !order.riderId) {
      // Broadcast to all online riders — they'll see it in their available orders feed
      emitRiderRequest("riders:available", order.toObject());
    }

    sendSuccess(res, order, "Order status updated");
  } catch (error) {
    next(error);
  }
}

/** Get orders by user */
export async function getOrdersByUser(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const userId = req.params.userId || req.user!._id;

    const [orders, total] = await Promise.all([
      Order.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("restaurantId", "name logo"),
      Order.countDocuments({ userId }),
    ]);

    sendPaginated(res, orders, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Get orders by restaurant */
export async function getOrdersByRestaurant(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const restaurantId = req.params.restaurantId;
    const { status } = req.query;

    const filter: any = { restaurantId };
    if (status) filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", "name phone"),
      Order.countDocuments(filter),
    ]);

    sendPaginated(res, orders, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Get orders by rider */
export async function getOrdersByRider(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const riderId = req.params.riderId || req.user!._id;
    const orders = await Order.find({ riderId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("restaurantId", "name address")
      .populate("userId", "name phone");
    sendSuccess(res, orders);
  } catch (error) {
    next(error);
  }
}

/** Rate an order */
export async function rateOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { userRating, riderRating, restaurantRating } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw ApiError.notFound("Order not found");

    if (String(order.userId) !== req.user!._id) {
      throw ApiError.forbidden("Not your order");
    }

    if (order.status !== "delivered") {
      throw ApiError.badRequest("Can only rate delivered orders");
    }

    if (userRating) order.userRating = userRating;
    if (riderRating) order.riderRating = riderRating;
    if (restaurantRating) {
      order.restaurantRating = restaurantRating;
      // Update restaurant average rating
      const restaurant = await Restaurant.findById(order.restaurantId);
      if (restaurant) {
        const newTotal = restaurant.totalRatings + 1;
        restaurant.rating =
          (restaurant.rating * restaurant.totalRatings + restaurantRating) / newTotal;
        restaurant.totalRatings = newTotal;
        await restaurant.save();
      }
    }

    await order.save();
    sendSuccess(res, order, "Rating submitted");
  } catch (error) {
    next(error);
  }
}

/** Get available orders for riders (status "ready" and unassigned) */
export async function getAvailableRiderOrders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const orders = await Order.find({ 
      status: "ready", 
      riderId: { $exists: false } 
    })
      .sort({ createdAt: -1 })
      .populate("restaurantId", "name logo address lat lng")
      .populate("userId", "name phone");
    sendSuccess(res, orders);
  } catch (error) {
    next(error);
  }
}

/** Get active orders for the logged-in rider (assigned, not delivered/cancelled) */
export async function getActiveRiderOrders(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const orders = await Order.find({ 
      riderId: req.user!._id, 
      status: { $in: ["accepted", "preparing", "ready", "picked"] } 
    })
      .sort({ createdAt: -1 })
      .populate("restaurantId", "name logo address lat lng")
      .populate("userId", "name phone");
    sendSuccess(res, orders);
  } catch (error) {
    next(error);
  }
}

/** Claim an order by a rider */
export async function claimOrder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    // 1. Initial check (non-blocking, fast check)
    const existingOrder = await Order.findById(req.params.id);
    if (!existingOrder) throw ApiError.notFound("Order not found");
    if (existingOrder.riderId) throw ApiError.badRequest("Order already claimed by another rider");

    // 2. Atomic findOneAndUpdate with exclusion filter
    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [
          { riderId: { $exists: false } },
          { riderId: null }
        ]
      },
      {
        $set: {
          riderId: req.user!._id as any,
        }
      },
      { new: true }
    );

    // If the atomic update returned null, someone else won the race!
    if (!order) {
      throw ApiError.badRequest("Order already claimed by another rider");
    }

    // Populate related documents for virtual fields and client coordinates
    await order.populate([
      { path: "restaurantId", select: "name logo address lat lng" },
      { path: "userId", select: "name phone" },
      { path: "riderId", select: "name phone currentLocation" }
    ]);

    // Emit status update so customer & restaurant see the rider assignment
    emitOrderUpdate(String(order._id), String(order.restaurantId._id || order.restaurantId), order.toObject());

    sendSuccess(res, order, "Order claimed successfully");
  } catch (error) {
    next(error);
  }
}
