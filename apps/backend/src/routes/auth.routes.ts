import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { rateLimiter } from "../middleware/rate-limiter.js";
import {
  sendOtp,
  verifyOtp,
  register,
  restaurantLogin,
  adminLogin,
  refreshToken,
  emailRegister,
  emailLogin,
  googleLogin,
} from "../controllers/auth.controller.js";

// ============================================================
// Auth Routes
// ============================================================

const router = Router();

router.post(
  "/send-otp",
  rateLimiter(10000, 5), // Max 5 OTP requests per 10 seconds
  validate([
    body("phone").notEmpty().withMessage("Phone number is required"),
    body("role").optional().isIn(["user", "rider"]).withMessage("Invalid role"),
  ]),
  sendOtp
);

router.post(
  "/verify-otp",
  validate([
    body("phone").notEmpty().withMessage("Phone is required"),
    body("otp").notEmpty().isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits"),
    body("role").optional().isIn(["user", "rider"]),
  ]),
  verifyOtp
);

router.post(
  "/register",
  validate([
    body("name").notEmpty().withMessage("Name is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
    body("role").optional().isIn(["user", "rider"]),
  ]),
  register
);

router.post(
  "/email/register",
  validate([
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ]),
  emailRegister
);

router.post(
  "/email/login",
  validate([
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ]),
  emailLogin
);

router.post(
  "/google",
  validate([
    body("idToken").notEmpty().withMessage("Google ID token is required"),
  ]),
  googleLogin
);

router.post(
  "/restaurant/login",
  validate([
    body("email").isEmail().withMessage("Valid email required"),
    body("password").notEmpty().withMessage("Password required"),
  ]),
  restaurantLogin
);

router.post(
  "/admin/login",
  validate([
    body("email").isEmail().withMessage("Valid email required"),
    body("password").notEmpty().withMessage("Password required"),
  ]),
  adminLogin
);

router.post(
  "/refresh-token",
  validate([
    body("refreshToken").notEmpty().withMessage("Refresh token required"),
  ]),
  refreshToken
);

export default router;
