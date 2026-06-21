import { Router } from "express";
import { authenticate, authenticateRestaurant } from "../middleware/auth.js";
import {
  listRestaurants,
  getRestaurant,
  getRestaurantMenu,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  updateRestaurant,
  getRestaurantDashboard,
  getFullMenu,
} from "../controllers/restaurant.controller.js";

// ============================================================
// Restaurant Routes
// ============================================================

const router = Router();

// Public routes
router.get("/", listRestaurants);
router.get("/:id", getRestaurant);
router.get("/:id/menu", getRestaurantMenu);

// Restaurant owner routes
router.put("/:id", authenticateRestaurant, updateRestaurant);
router.post("/:id/menu/items", authenticateRestaurant, addMenuItem);
router.put("/:id/menu/items/:itemId", authenticateRestaurant, updateMenuItem);
router.delete("/:id/menu/items/:itemId", authenticateRestaurant, deleteMenuItem);

// Restaurant dashboard routes
router.get("/dashboard/stats", authenticateRestaurant, getRestaurantDashboard);
router.get("/dashboard/menu", authenticateRestaurant, getFullMenu);

export default router;
