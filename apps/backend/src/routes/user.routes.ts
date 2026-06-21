import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getProfile,
  updateProfile,
  getAddresses,
  addAddress,
  deleteAddress,
  getUserOrders,
  getWallet,
  topUpWallet,
  updateFcmToken,
} from "../controllers/user.controller.js";

// ============================================================
// User Routes
// ============================================================

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.get("/addresses", getAddresses);
router.post("/addresses", addAddress);
router.delete("/addresses/:id", deleteAddress);
router.get("/orders", getUserOrders);
router.get("/wallet", getWallet);
router.post("/wallet/topup", topUpWallet);
router.put("/fcm-token", updateFcmToken);

export default router;
