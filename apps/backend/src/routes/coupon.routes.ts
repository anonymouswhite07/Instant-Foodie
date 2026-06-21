import { Router } from "express";
import { validateCoupon } from "../controllers/coupon.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Validate coupon route
router.get("/validate/:code", authenticate, validateCoupon);

export default router;
