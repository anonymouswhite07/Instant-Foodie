import { Router } from "express";
import { authenticate, authenticateRestaurant, authenticateRider, authorize } from "../middleware/auth.js";
import {
  createOrder,
  getOrder,
  updateOrderStatus,
  getOrdersByUser,
  getOrdersByRestaurant,
  getOrdersByRider,
  rateOrder,
  getAvailableRiderOrders,
  getActiveRiderOrders,
  claimOrder,
} from "../controllers/order.controller.js";
import { getUserOrders } from "../controllers/user.controller.js";

// ============================================================
// Order Routes
// ============================================================

const router = Router();

// User order routes
router.post("/", authenticate, createOrder);
router.get("/", authenticate, getUserOrders);
router.get("/:id", authenticate, getOrder);
router.post("/:id/rate", authenticate, rateOrder);
router.get("/user/:userId", authenticate, getOrdersByUser);

// Restaurant order routes
router.get("/restaurant/:restaurantId", authenticateRestaurant, getOrdersByRestaurant);
router.put("/:id/status", authenticate, updateOrderStatus);

// Rider order routes
router.get("/rider/available", authenticateRider, getAvailableRiderOrders);
router.get("/rider/active", authenticateRider, getActiveRiderOrders);
router.post("/:id/claim", authenticateRider, claimOrder);
router.get("/rider/:riderId", authenticateRider, getOrdersByRider);

export default router;
