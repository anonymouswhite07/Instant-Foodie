import mongoose, { Schema, type Document } from "mongoose";

// ============================================================
// MenuItem Model
// ============================================================

export interface IMenuItem extends Document {
  restaurantId: mongoose.Types.ObjectId;
  categoryId: string;
  name: string;
  description: string;
  image?: string;
  price: number;
  discountPrice?: number;
  isVeg: boolean;
  isAvailable: boolean;
  addOns: Array<{
    name: string;
    price: number;
  }>;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const addOnSchema = new Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: true }
);

const menuItemSchema = new Schema<IMenuItem>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    categoryId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    image: { type: String },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    isVeg: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    addOns: [addOnSchema],
    tags: [{ type: String }],
  },
  { timestamps: true }
);

menuItemSchema.index({ restaurantId: 1, categoryId: 1 });
menuItemSchema.index({ restaurantId: 1, isAvailable: 1 });
menuItemSchema.index({ name: "text", description: "text" });

export const MenuItem = mongoose.model<IMenuItem>("MenuItem", menuItemSchema);
