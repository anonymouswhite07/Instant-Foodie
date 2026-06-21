import { apiFetch } from "./api";
import { Order, OrderStatus } from "@instant_foodiev1/shared";

export async function getAvailableOrders(): Promise<Order[]> {
  const res = await apiFetch<{ success: boolean; data: Order[] }>("/orders/rider/available");
  const payload = (res as any).data || res;
  return payload.data || payload || [];
}

export async function getActiveOrders(): Promise<Order[]> {
  const res = await apiFetch<{ success: boolean; data: Order[] }>("/orders/rider/active");
  const payload = (res as any).data || res;
  return payload.data || payload || [];
}

export async function claimOrder(orderId: string): Promise<Order> {
  const res = await apiFetch<{ success: boolean; order: Order }>(`/orders/${orderId}/claim`, {
    method: "POST",
  });
  const payload = (res as any).data || res;
  return payload.order || payload;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
  const res = await apiFetch<{ success: boolean; order: Order }>(`/orders/${orderId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
  const payload = (res as any).data || res;
  return payload.order || payload;
}

export async function getRiderEarningsHistory(): Promise<{
  earnings: { today: number; week: number; total: number };
  history: Order[];
}> {
  const res = await apiFetch<{
    success: boolean;
    earnings: { today: number; week: number; total: number };
    history: Order[];
  }>("/rider/earnings");
  const payload = (res as any).data || res;
  return payload;
}
