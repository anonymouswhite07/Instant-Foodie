import { apiFetch } from "./api";
import { Rider, CreateRiderInput } from "@instant_foodiev1/shared";

export async function sendOtp(phone: string): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ phone, role: "rider" }),
  });
}

export async function verifyOtp(
  phone: string,
  otp: string
): Promise<{
  success: boolean;
  tokens?: { accessToken: string; refreshToken?: string };
  rider: Rider | null;
}> {
  return apiFetch<{
    success: boolean;
    tokens?: { accessToken: string; refreshToken?: string };
    rider: Rider | null;
  }>("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ phone, otp, role: "rider" }),
  });
}

export async function registerRider(input: CreateRiderInput): Promise<{ success: boolean; rider: Rider }> {
  return apiFetch<{ success: boolean; rider: Rider }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ ...input, role: "rider" }),
  });
}
