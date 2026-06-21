import mongoose, { Schema, type Document } from "mongoose";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@instant_foodiev1/shared";

// ============================================================
// Order Model
// ============================================================

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  restaurantId: mongoose.Types.ObjectId;
  riderId?: mongoose.Types.ObjectId;
  items: Array<{
    menuItemId: mongoose.Types.ObjectId;
    name: string;
    qty: number;
    price: number;
    addOns: Array<{ name: string; price: number }>;
  }>;
  status: string;
  statusTimeline: Array<{
    status: string;
    time: Date;
  }>;
  deliveryAddress: {
    lat: number;
    lng: number;
    address: string;
  };
  payment: {
    method: string;
    status: string;
    transactionId?: string;
  };
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode?: string;
  estimatedTime?: number;
  userRating?: number;
  riderRating?: number;
  restaurantRating?: number;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema(
  {
    menuItemId: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
    addOns: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
      },
    ],
  },
  { _id: false }
);

const statusTimelineSchema = new Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    time: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    riderId: { type: Schema.Types.ObjectId, ref: "Rider" },
    items: { type: [orderItemSchema], required: true },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "placed",
    },
    statusTimeline: [statusTimelineSchema],
    deliveryAddress: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: { type: String, required: true },
    },
    payment: {
      method: { type: String, enum: PAYMENT_METHODS, required: true },
      status: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
      transactionId: { type: String },
    },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String },
    estimatedTime: { type: Number },
    userRating: { type: Number, min: 1, max: 5 },
    riderRating: { type: Number, min: 1, max: 5 },
    restaurantRating: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);

orderSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret: any) => {
    if (ret.restaurantId && typeof ret.restaurantId === "object") {
      ret.restaurantName = ret.restaurantId.name;
    }
    if (ret.userId && typeof ret.userId === "object") {
      ret.userName = ret.userId.name;
    }
    if (ret.riderId && typeof ret.riderId === "object") {
      ret.riderName = ret.riderId.name;
    }
    return ret;
  },
});

orderSchema.set("toObject", {
  virtuals: true,
  transform: (doc, ret: any) => {
    if (ret.restaurantId && typeof ret.restaurantId === "object") {
      ret.restaurantName = ret.restaurantId.name;
    }
    if (ret.userId && typeof ret.userId === "object") {
      ret.userName = ret.userId.name;
    }
    if (ret.riderId && typeof ret.riderId === "object") {
      ret.riderName = ret.riderId.name;
    }
    return ret;
  },
});

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ restaurantId: 1, createdAt: -1 });
orderSchema.index({ riderId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrder>("Order", orderSchema);
