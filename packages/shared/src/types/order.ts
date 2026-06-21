// ============================================================
// Order Types
// ============================================================

export const ORDER_STATUSES = [
  "placed",
  "accepted",
  "preparing",
  "ready",
  "picked",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["card", "cash", "wallet"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["pending", "completed", "failed", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface OrderItemAddOn {
  name: string;
  price: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  qty: number;
  price: number;
  addOns: OrderItemAddOn[];
}

export interface StatusTimeline {
  status: OrderStatus;
  time: string;
}

export interface PaymentInfo {
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
}

export interface DeliveryAddress {
  lat: number;
  lng: number;
  address: string;
}

export interface Order {
  _id: string;
  userId: string;
  restaurantId: string;
  riderId?: string;
  items: OrderItem[];
  status: OrderStatus;
  statusTimeline: StatusTimeline[];
  deliveryAddress: DeliveryAddress;
  payment: PaymentInfo;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode?: string;
  estimatedTime?: number; // minutes
  userRating?: number;
  riderRating?: number;
  restaurantRating?: number;
  restaurantName?: string;
  userName?: string;
  riderName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  restaurantId: string;
  items: OrderItem[];
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  couponCode?: string;
}
