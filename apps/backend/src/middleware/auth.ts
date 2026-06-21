import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { Restaurant } from "../models/Restaurant.js";
import { Rider } from "../models/Rider.js";
import { ApiError } from "../utils/api-error.js";

// ============================================================
// Auth Middleware
// ============================================================

export interface AuthRequest extends Request {
  user?: {
    _id: string;
    role: string;
    phone?: string;
    email?: string;
  };
}

/**
 * Verify JWT token and attach user info to request
 */
export function authenticate(req: AuthRequest, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw ApiError.unauthorized("No token provided");
    }

    const token = authHeader.split(" ")[1]!;
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      _id: string;
      role: string;
      phone?: string;
      email?: string;
    };

    req.user = decoded;
    next();
  } catch (error) {
    next(ApiError.unauthorized("Invalid or expired token"));
  }
}

/**
 * Require specific roles
 */
export function authorize(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized("Not authenticated"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(ApiError.forbidden("Insufficient permissions"));
      return;
    }
    next();
  };
}

/**
 * Verify restaurant owner authentication (email/password based JWT)
 */
export async function authenticateRestaurant(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw ApiError.unauthorized("No token provided");
    }

    const token = authHeader.split(" ")[1]!;
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      _id: string;
      role: string;
      email?: string;
    };

    if (decoded.role !== "restaurant") {
      throw ApiError.forbidden("Restaurant access required");
    }

    const restaurant = await Restaurant.findById(decoded._id);
    if (!restaurant) {
      throw ApiError.unauthorized("Restaurant not found");
    }

    req.user = { _id: decoded._id, role: "restaurant", email: decoded.email };
    next();
  } catch (error) {
    next(ApiError.unauthorized("Invalid or expired token"));
  }
}

/**
 * Verify rider authentication (OTP-based JWT)
 */
export async function authenticateRider(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw ApiError.unauthorized("No token provided");
    }

    const token = authHeader.split(" ")[1]!;
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      _id: string;
      role: string;
      phone?: string;
    };

    if (decoded.role !== "rider") {
      throw ApiError.forbidden("Rider access required");
    }

    const rider = await Rider.findById(decoded._id);
    if (!rider || !rider.isActive) {
      throw ApiError.unauthorized("Rider not found or deactivated");
    }

    req.user = { _id: decoded._id, role: "rider", phone: decoded.phone };
    next();
  } catch (error) {
    next(ApiError.unauthorized("Invalid or expired token"));
  }
}

/**
 * Generate JWT tokens
 */
export function generateTokens(payload: { _id: string; role: string; phone?: string; email?: string }) {
  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRY,
  } as any);

  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  } as any);

  return { accessToken, refreshToken };
}
