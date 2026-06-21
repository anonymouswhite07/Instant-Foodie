import "dotenv/config";
import { z } from "zod";

// ============================================================
// Environment Configuration
// ============================================================

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  JWT_REFRESH_SECRET: z.string().min(1, "JWT_REFRESH_SECRET is required"),
  JWT_EXPIRY: z.string().default("7d"),
  JWT_REFRESH_EXPIRY: z.string().default("30d"),
  CORS_ORIGIN: z.string().default("http://localhost:3001"),

  // Firebase (optional for dev)
  FIREBASE_SERVICE_ACCOUNT: z.string().optional(),

  // Cloudinary (optional for dev)
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Stripe (optional for dev)
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // Google Maps (optional for dev)
  GOOGLE_MAPS_API_KEY: z.string().optional(),

  // Google Auth
  GOOGLE_CLIENT_ID: z.string().default("your-google-client-id.apps.googleusercontent.com"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
