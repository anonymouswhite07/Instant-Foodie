import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";

import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { errorHandler } from "./middleware/error-handler.js";
import { initializeSocket } from "./socket/index.js";

// Route imports
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import restaurantRoutes from "./routes/restaurant.routes.js";
import orderRoutes from "./routes/order.routes.js";
import riderRoutes from "./routes/rider.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import couponRoutes from "./routes/coupon.routes.js";

// ============================================================
// Express Server
// ============================================================

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
initializeSocket(httpServer);

// ── Middleware ──────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || env.NODE_ENV === "development") {
      callback(null, true);
    } else {
      const allowedOrigins = env.CORS_ORIGIN.split(",");
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    }
  },
  credentials: true
}));
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

// Raw body for Stripe webhook (must come before express.json)
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));

// JSON body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/user", userRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/riders", riderRoutes);
app.use("/api/rider", riderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/coupons", couponRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Error Handler ──────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ───────────────────────────────────────────
async function start() {
  await connectDatabase();

  httpServer.listen(env.PORT, () => {
    console.log(`
🍔 Instant Foodie Backend
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 Server:    http://localhost:${env.PORT}
🔌 Socket.io: ws://localhost:${env.PORT}
📊 Health:    http://localhost:${env.PORT}/api/health
🌍 Env:       ${env.NODE_ENV}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
  });
}

start().catch(console.error);

export default app;
