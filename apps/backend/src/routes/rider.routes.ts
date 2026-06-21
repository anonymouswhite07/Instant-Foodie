import { Router } from "express";
import { authenticateRider } from "../middleware/auth.js";
import {
  getRiderProfile,
  toggleAvailability,
  getEarnings,
  updateLocation,
  getRiderOrders,
  updateRiderProfile,
  requestWithdrawal,
  updateRiderFcmToken,
} from "../controllers/rider.controller.js";

// ============================================================
// Rider Routes
// ============================================================

const router = Router();

// All rider routes require rider authentication
router.use(authenticateRider);

router.get("/profile", getRiderProfile);
router.put("/profile", updateRiderProfile);
router.put("/toggle-availability", toggleAvailability);
router.get("/earnings", getEarnings);
router.post("/location", updateLocation);
router.get("/orders", getRiderOrders);
router.post("/withdrawal", requestWithdrawal);
router.post("/profile/payout", requestWithdrawal);
router.put("/fcm-token", updateRiderFcmToken);

export default router;
