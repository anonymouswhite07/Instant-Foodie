import { Router } from "express";
import { Category } from "../models/Category.js";
import { sendSuccess } from "../utils/api-response.js";

// ============================================================
// Category Public Routes
// ============================================================

const router = Router();

/** Get all active categories (public) */
router.get("/", async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    sendSuccess(res, categories);
  } catch (error) {
    next(error);
  }
});

export default router;
