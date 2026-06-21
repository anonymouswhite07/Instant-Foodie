import type { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/api-response.js";

interface RateLimitStore {
  [ip: string]: {
    timestamps: number[];
  };
}

const store: RateLimitStore = {};

/**
 * Custom memory-based sliding-window rate limiter middleware.
 * @param windowMs Time window in milliseconds (default: 1 minute)
 * @param maxLimit Maximum requests allowed inside the window (default: 10)
 */
export function rateLimiter(windowMs: number = 60000, maxLimit: number = 10) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Determine client identifier (IP address)
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();

    if (!store[ip]) {
      store[ip] = { timestamps: [] };
    }

    // Filter out timestamps outside the current window
    store[ip].timestamps = store[ip].timestamps.filter(
      (timestamp) => now - timestamp < windowMs
    );

    if (store[ip].timestamps.length >= maxLimit) {
      sendError(res, 429, "Too many requests, please try again later.");
      return;
    }

    // Record this request timestamp
    store[ip].timestamps.push(now);
    next();
  };
}
