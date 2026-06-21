import mongoose, { Schema, type Document } from "mongoose";
import { VEHICLE_TYPES } from "@instant_foodiev1/shared";

// ============================================================
// Rider Model
// ============================================================

export interface IRider extends Document {
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  password?: string;
  vehicleType: string;
  vehicleNumber: string;
  licenseNumber: string;
  documents: Array<{
    type: string;
    url: string;
    verified: boolean;
  }>;
  isAvailable: boolean;
  isApproved: boolean;
  isActive: boolean;
  currentLocation: {
    lat: number;
    lng: number;
  };
  earnings: {
    today: number;
    week: number;
    total: number;
  };
  withdrawalRequests: Array<{
    amount: number;
    status: "pending" | "approved" | "rejected";
    requestedAt: Date;
    processedAt?: Date;
  }>;
  rating: number;
  totalRatings: number;
  fcmToken?: string;
  otp?: string;
  otpExpiry?: Date;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const riderDocumentSchema = new Schema(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    verified: { type: Boolean, default: false },
  },
  { _id: true }
);

const withdrawalRequestSchema = new Schema(
  {
    amount: { type: Number, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    requestedAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
  },
  { _id: true }
);

const riderSchema = new Schema<IRider>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    avatar: { type: String },
    password: { type: String, select: false },
    vehicleType: { type: String, enum: VEHICLE_TYPES, required: true },
    vehicleNumber: { type: String, required: true },
    licenseNumber: { type: String, required: true },
    documents: [riderDocumentSchema],
    isAvailable: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    currentLocation: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    earnings: {
      today: { type: Number, default: 0 },
      week: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    withdrawalRequests: [withdrawalRequestSchema],
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    fcmToken: { type: String },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

riderSchema.index({ isAvailable: 1, isApproved: 1 });
riderSchema.index({ "currentLocation.lat": 1, "currentLocation.lng": 1 });

export const Rider = mongoose.model<IRider>("Rider", riderSchema);
