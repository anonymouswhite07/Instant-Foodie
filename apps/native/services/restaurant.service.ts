import { apiFetch } from "./api";
import { Restaurant, MenuItem, Category, Coupon } from "@instant_foodiev1/shared";

export async function listRestaurants(): Promise<Restaurant[]> {
  const res = await apiFetch<{ success: boolean; data: Restaurant[] }>("restaurants");
  return res.data;
}

export async function getRestaurantDetail(id: string): Promise<Restaurant & { menu: MenuItem[] }> {
  const res = await apiFetch<{ success: boolean; data: Restaurant & { menu: MenuItem[] } }>(`restaurants/${id}`);
  return res.data;
}

export async function getCategories(): Promise<Category[]> {
  const res = await apiFetch<{ success: boolean; data: Category[] }>("categories");
  return res.data;
}

export async function validateCoupon(code: string): Promise<Coupon> {
  const res = await apiFetch<{ success: boolean; coupon: Coupon }>(`coupons/validate/${code}`);
  return res.coupon;
}
