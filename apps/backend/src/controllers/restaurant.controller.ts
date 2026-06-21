import type { Request, Response, NextFunction } from "express";
import { Restaurant } from "../models/Restaurant.js";
import { MenuItem } from "../models/MenuItem.js";
import type { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess, sendCreated, sendPaginated } from "../utils/api-response.js";
import { getPaginationOptions } from "../utils/pagination.js";

// ============================================================
// Restaurant Controller
// ============================================================

/** List restaurants with filtering */
export async function listRestaurants(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPaginationOptions(req);
    const { city, cuisine, search, sort } = req.query;

    const filter: any = { isApproved: true };
    if (city) filter.city = new RegExp(city as string, "i");
    if (cuisine) filter.cuisines = { $in: [cuisine] };
    if (search) {
      filter.$or = [
        { name: new RegExp(search as string, "i") },
        { cuisines: new RegExp(search as string, "i") },
      ];
    }

    let sortObj: any = { rating: -1 };
    if (sort === "deliveryTime") sortObj = { estimatedDeliveryTime: 1 };
    if (sort === "rating") sortObj = { rating: -1 };
    if (sort === "name") sortObj = { name: 1 };

    const [restaurants, total] = await Promise.all([
      Restaurant.find(filter)
        .select("-owner.password -refreshToken")
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Restaurant.countDocuments(filter),
    ]);

    sendPaginated(res, restaurants, page, limit, total);
  } catch (error) {
    next(error);
  }
}

/** Get single restaurant */
export async function getRestaurant(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await Restaurant.findById(req.params.id).select("-owner.password -refreshToken");
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    
    // Fetch and attach menu items in flat format for Customer App details screen compatibility
    const menu = await MenuItem.find({
      restaurantId: req.params.id,
      isAvailable: true,
    }).sort({ categoryId: 1, name: 1 });

    sendSuccess(res, {
      ...restaurant.toObject(),
      menu,
    });
  } catch (error) {
    next(error);
  }
}

/** Get restaurant menu */
export async function getRestaurantMenu(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) throw ApiError.notFound("Restaurant not found");

    const menuItems = await MenuItem.find({
      restaurantId: req.params.id,
      isAvailable: true,
    }).sort({ categoryId: 1, name: 1 });

    // Group by category
    const menuByCategory: Record<string, typeof menuItems> = {};
    for (const item of menuItems) {
      const category = item.categoryId || "Uncategorized";
      if (!menuByCategory[category]) {
        menuByCategory[category] = [];
      }
      menuByCategory[category].push(item);
    }

    sendSuccess(res, { restaurant, menu: menuByCategory });
  } catch (error) {
    next(error);
  }
}

/** Add menu item (restaurant owner) */
export async function addMenuItem(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const restaurantId = req.params.id;

    // Verify ownership
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    if (String(restaurant._id) !== req.user!._id) {
      throw ApiError.forbidden("Not your restaurant");
    }

    const menuItem = await MenuItem.create({
      ...req.body,
      restaurantId,
    });

    sendCreated(res, menuItem);
  } catch (error) {
    next(error);
  }
}

/** Update menu item */
export async function updateMenuItem(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { id: restaurantId, itemId } = req.params;

    // Verify ownership
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    if (String(restaurant._id) !== req.user!._id) {
      throw ApiError.forbidden("Not your restaurant");
    }

    const menuItem = await MenuItem.findOneAndUpdate(
      { _id: itemId, restaurantId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!menuItem) throw ApiError.notFound("Menu item not found");
    sendSuccess(res, menuItem, "Menu item updated");
  } catch (error) {
    next(error);
  }
}

/** Delete menu item */
export async function deleteMenuItem(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { id: restaurantId, itemId } = req.params;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    if (String(restaurant._id) !== req.user!._id) {
      throw ApiError.forbidden("Not your restaurant");
    }

    const menuItem = await MenuItem.findOneAndDelete({ _id: itemId, restaurantId });
    if (!menuItem) throw ApiError.notFound("Menu item not found");
    sendSuccess(res, null, "Menu item deleted");
  } catch (error) {
    next(error);
  }
}

/** Update restaurant profile (owner) */
export async function updateRestaurant(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) throw ApiError.notFound("Restaurant not found");
    if (String(restaurant._id) !== req.user!._id) {
      throw ApiError.forbidden("Not your restaurant");
    }

    const allowedFields = [
      "name", "description", "logo", "banner", "address", "lat", "lng",
      "city", "categories", "cuisines", "isOpen", "openingHours",
      "estimatedDeliveryTime", "isHoliday",
    ];

    const updates: any = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updated = await Restaurant.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-owner.password -refreshToken");

    sendSuccess(res, updated, "Restaurant updated");
  } catch (error) {
    next(error);
  }
}

/** Get restaurant dashboard stats */
export async function getRestaurantDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { Order } = await import("../models/Order.js");

    const restaurantId = req.user!._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ordersToday, revenueResult, pendingOrders, restaurant] = await Promise.all([
      Order.countDocuments({ restaurantId, createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { restaurantId: restaurantId, createdAt: { $gte: today }, status: "delivered" } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.countDocuments({ restaurantId, status: { $in: ["placed", "accepted", "preparing"] } }),
      Restaurant.findById(restaurantId).select("rating"),
    ]);

    sendSuccess(res, {
      ordersToday,
      revenueToday: revenueResult[0]?.total || 0,
      pendingOrders,
      averageRating: restaurant?.rating || 0,
    });
  } catch (error) {
    next(error);
  }
}

/** Get all menu items for restaurant (including unavailable) */
export async function getFullMenu(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const restaurantId = req.user!._id;
    const menuItems = await MenuItem.find({ restaurantId }).sort({ categoryId: 1, name: 1 });
    sendSuccess(res, menuItems);
  } catch (error) {
    next(error);
  }
}
