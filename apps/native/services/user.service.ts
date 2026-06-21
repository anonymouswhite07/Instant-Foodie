import { apiFetch } from "./api";
import { User, Address } from "@instant_foodiev1/shared";

export async function getUserProfile(): Promise<User> {
  const res = await apiFetch<{ success: boolean; data?: User; user?: User }>("user/profile");
  return res.data || res.user!;
}

export async function updateUserProfile(data: Partial<User>): Promise<User> {
  const res = await apiFetch<{ success: boolean; data?: User; user?: User }>("user/profile", {
    method: "PUT",
    body: JSON.stringify(data)
  });
  return res.data || res.user!;
}

export async function addAddress(address: Omit<Address, "_id" | "isDefault">): Promise<Address[]> {
  const res = await apiFetch<{ success: boolean; data?: Address[]; addresses?: Address[] }>("user/addresses", {
    method: "POST",
    body: JSON.stringify(address)
  });
  return res.data || res.addresses!;
}

export async function deleteAddress(id: string): Promise<Address[]> {
  const res = await apiFetch<{ success: boolean; data?: Address[]; addresses?: Address[] }>(`user/addresses/${id}`, {
    method: "DELETE"
  });
  return res.data || res.addresses!;
}

export async function topupWallet(amount: number): Promise<User["wallet"]> {
  const res = await apiFetch<{ success: boolean; data?: { balance: number }; wallet?: User["wallet"] }>("user/wallet/topup", {
    method: "POST",
    body: JSON.stringify({ amount })
  });
  return res.wallet || { balance: res.data?.balance || 0, transactions: [] };
}
