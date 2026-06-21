import { apiFetch } from "./api";
import { Rider } from "@instant_foodiev1/shared";

export async function getRiderProfile(): Promise<Rider> {
  const res = await apiFetch<{ success: boolean; rider: Rider }>("/rider/profile");
  const payload = (res as any).data || res;
  return payload.rider || payload;
}

export async function updateRiderProfile(data: Partial<Rider>): Promise<Rider> {
  const res = await apiFetch<{ success: boolean; rider: Rider }>("/rider/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
  const payload = (res as any).data || res;
  return payload.rider || payload;
}

export async function requestRiderPayout(amount: number): Promise<{
  withdrawalRequests: Rider["withdrawalRequests"];
  earnings: Rider["earnings"];
}> {
  const res = await apiFetch<{
    withdrawalRequests: Rider["withdrawalRequests"];
    earnings: Rider["earnings"];
  }>("/rider/profile/payout", {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
  const payload = (res as any).data || res;
  return payload;
}
