import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  createPaymentIntent,
  handleWebhook,
  getPaymentHistory,
} from "../controllers/payment.controller.js";

// ============================================================
// Payment Routes
// ============================================================

const router = Router();

router.post("/create-intent", authenticate, createPaymentIntent);
router.post("/webhook", handleWebhook); // No auth — Stripe calls this
router.get("/history", authenticate, getPaymentHistory);

export default router;
