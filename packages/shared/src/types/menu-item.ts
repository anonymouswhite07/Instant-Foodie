// ============================================================
// Menu Item Types
// ============================================================

export interface AddOn {
  _id?: string;
  name: string;
  price: number;
}

export interface MenuItem {
  _id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  image?: string;
  price: number;
  discountPrice?: number;
  isVeg: boolean;
  isAvailable: boolean;
  addOns: AddOn[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type CreateMenuItemInput = Omit<MenuItem, "_id" | "createdAt" | "updatedAt">;

export type UpdateMenuItemInput = Partial<Omit<MenuItem, "_id" | "restaurantId" | "createdAt" | "updatedAt">>;
