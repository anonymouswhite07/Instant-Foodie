import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/api-response.js";
import { env } from "../config/env.js";

// ============================================================
// Payment Controller
// ============================================================

/** Create payment intent (Stripe) */
export async function createPaymentIntent(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { orderId, amount } = req.body;

    if (!env.STRIPE_SECRET_KEY) {
      // Dev mode — simulate payment
      sendSuccess(res, {
        clientSecret: "dev_mode_simulated_payment",
        paymentIntentId: `pi_dev_${Date.now()}`,
      }, "Payment simulated (dev mode)");
      return;
    }

    // Dynamic import to avoid errors when Stripe key is not set
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(env.STRIPE_SECRET_KEY);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe uses cents
      currency: "usd",
      metadata: { orderId },
    });

    sendSuccess(res, {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    next(error);
  }
}

/** Handle Stripe webhook */
export async function handleWebhook(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
      res.status(200).json({ received: true, mode: "dev" });
      return;
    }

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(env.STRIPE_SECRET_KEY);

    const sig = req.headers["stripe-signature"] as string;
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object as any;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          "payment.status": "completed",
          "payment.transactionId": paymentIntent.id,
        });
      }
    }

    if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object as any;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          "payment.status": "failed",
        });
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
}

/** Get payment history */
export async function getPaymentHistory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const orders = await Order.find({
      userId: req.user!._id,
      "payment.status": { $in: ["completed", "failed"] },
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("total payment createdAt restaurantId")
      .populate("restaurantId", "name");

    sendSuccess(res, orders);
  } catch (error) {
    next(error);
  }
}
