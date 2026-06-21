import { apiFetch } from "./api";
import { Order, CreateOrderInput } from "@instant_foodiev1/shared";

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const res = await apiFetch<{ success: boolean; order: Order }>("orders", {
    method: "POST",
    body: JSON.stringify(input)
  });
  return res.order;
}

export async function listOrders(): Promise<Order[]> {
  const res = await apiFetch<{ success: boolean; data: Order[] }>("orders");
  return res.data;
}

export async function getOrderDetail(id: string): Promise<Order> {
  const res = await apiFetch<{ success: boolean; data: Order }>(`orders/${id}`);
  return res.data;
}

export async function rateOrder(id: string, rating: number, comment?: string): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>(`orders/${id}/rate`, {
    method: "POST",
    body: JSON.stringify({ rating, comment })
  });
}
