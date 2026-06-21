// ============================================================
// Category Types
// ============================================================

export interface Category {
  _id: string;
  name: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateCategoryInput = Omit<Category, "_id" | "createdAt" | "updatedAt">;
