import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  getDashboardStats,
  listUsers,
  toggleUserBan,
  listRiders,
  approveRider,
  listRestaurants,
  approveRestaurant,
  createRestaurant,
  listOrders,
  assignRider,
  createCoupon,
  listCoupons,
  updateCoupon,
  deleteCoupon,
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
  listPayouts,
  approveWithdrawal,
  updateCommission,
  getAnalytics,
} from "../controllers/admin.controller.js";

// ============================================================
// Admin Routes
// ============================================================

const router = Router();

// All admin routes require admin authentication
router.use(authenticate, authorize("admin"));

// Dashboard
router.get("/dashboard-stats", getDashboardStats);
router.get("/analytics", getAnalytics);

// Users
router.get("/users", listUsers);
router.put("/users/:id/ban", toggleUserBan);

// Riders
router.get("/riders", listRiders);
router.put("/riders/:id/approve", approveRider);

// Restaurants
router.get("/restaurants", listRestaurants);
router.post("/restaurants", createRestaurant);
router.put("/restaurants/:id/approve", approveRestaurant);
router.put("/restaurants/:id/commission", updateCommission);

// Orders
router.get("/orders", listOrders);
router.put("/orders/:id/assign-rider", assignRider);

// Coupons
router.get("/coupons", listCoupons);
router.post("/coupons", createCoupon);
router.put("/coupons/:id", updateCoupon);
router.delete("/coupons/:id", deleteCoupon);

// Categories
router.get("/categories", listCategories);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

// Payouts
router.get("/payouts", listPayouts);
router.put("/payouts/approve", approveWithdrawal);

export default router;
