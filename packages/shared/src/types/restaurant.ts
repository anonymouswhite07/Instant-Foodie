// ============================================================
// Restaurant Types
// ============================================================

export interface OpeningHours {
  open: string; // "09:00"
  close: string; // "22:00"
}

export interface RestaurantOwner {
  name: string;
  email: string;
  password?: string; // Never sent to client
}

export interface Restaurant {
  _id: string;
  name: string;
  description: string;
  logo?: string;
  banner?: string;
  owner: RestaurantOwner;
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
  commission: number; // percentage
  openingHours: OpeningHours;
  estimatedDeliveryTime: number; // minutes
  isHoliday: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateRestaurantInput = Omit<
  Restaurant,
  "_id" | "rating" | "totalRatings" | "isApproved" | "createdAt" | "updatedAt"
>;

export type UpdateRestaurantInput = Partial<
  Omit<Restaurant, "_id" | "owner" | "createdAt" | "updatedAt">
>;
