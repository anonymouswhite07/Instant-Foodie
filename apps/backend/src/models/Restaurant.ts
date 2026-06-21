import mongoose, { Schema, type Document } from "mongoose";

// ============================================================
// Restaurant Model
// ============================================================

export interface IRestaurant extends Document {
  name: string;
  description: string;
  logo?: string;
  banner?: string;
  owner: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  };
  address: string;
  lat: number;
  lng: number;
  city: string;
  categories: string[];
  cuisines: string[];
  rating: number;
  totalRatings: number;
  isOpen: boolean;
  isApproved: boolean;
  commission: number;
  openingHours: {
    open: string;
    close: string;
  };
  estimatedDeliveryTime: number;
  isHoliday: boolean;
  fcmToken?: string;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const restaurantSchema = new Schema<IRestaurant>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    logo: { type: String },
    banner: { type: String },
    owner: {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true, lowercase: true },
      password: { type: String, required: true, select: false },
      phone: { type: String },
    },
    address: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    city: { type: String, required: true, trim: true },
    categories: [{ type: String }],
    cuisines: [{ type: String }],
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    isOpen: { type: Boolean, default: true },
    isApproved: { type: Boolean, default: false },
    commission: { type: Number, default: 15 },
    openingHours: {
      open: { type: String, default: "09:00" },
      close: { type: String, default: "22:00" },
    },
    estimatedDeliveryTime: { type: Number, default: 30 },
    isHoliday: { type: Boolean, default: false },
    fcmToken: { type: String },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

restaurantSchema.index({ city: 1 });
restaurantSchema.index({ lat: 1, lng: 1 });
restaurantSchema.index({ isApproved: 1, isOpen: 1 });

export const Restaurant = mongoose.model<IRestaurant>("Restaurant", restaurantSchema);
