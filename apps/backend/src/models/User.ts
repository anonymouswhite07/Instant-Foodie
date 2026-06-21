import mongoose, { Schema, type Document } from "mongoose";

// ============================================================
// User Model
// ============================================================

export interface IUser extends Document {
  name: string;
  phone?: string;
  email?: string;
  avatar?: string;
  password?: string;
  googleId?: string;
  role: "user" | "admin";
  addresses: Array<{
    label: string;
    address: string;
    lat: number;
    lng: number;
    isDefault: boolean;
  }>;
  wallet: {
    balance: number;
    transactions: Array<{
      type: "credit" | "debit";
      amount: number;
      description: string;
      orderId?: mongoose.Types.ObjectId;
      createdAt: Date;
    }>;
  };
  loyaltyPoints: number;
  fcmToken?: string;
  isActive: boolean;
  otp?: string;
  otpExpiry?: Date;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema(
  {
    label: { type: String, required: true },
    address: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const walletTransactionSchema = new Schema(
  {
    type: { type: String, enum: ["credit", "debit"], required: true },
    amount: { type: Number, required: true },
    description: { type: String, required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, unique: true, sparse: true, trim: true },
    email: { type: String, unique: true, sparse: true, trim: true, lowercase: true },
    avatar: { type: String },
    password: { type: String, select: false },
    googleId: { type: String, unique: true, sparse: true, trim: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    addresses: [addressSchema],
    wallet: {
      balance: { type: Number, default: 0 },
      transactions: [walletTransactionSchema],
    },
    loyaltyPoints: { type: Number, default: 0 },
    fcmToken: { type: String },
    isActive: { type: Boolean, default: true },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

// phone is already unique-indexed via the schema definition

export const User = mongoose.model<IUser>("User", userSchema);
