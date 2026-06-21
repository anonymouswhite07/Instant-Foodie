import { apiFetch } from "./api";
import { LoginResponse } from "@instant_foodiev1/shared";

export async function sendOtp(phone: string): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ phone })
  });
}

export async function verifyOtp(phone: string, otp: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ phone, otp })
  });
}

export async function registerEmail(name: string, email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("auth/email/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password })
  });
}

export async function loginEmail(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("auth/email/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function loginGoogle(idToken: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken })
  });
}
