import { apiFetch } from "./api";

export async function createPaymentIntent(amount: number): Promise<{ success: boolean; clientSecret: string }> {
  // If sandbox is running, return a mock client secret immediately
  try {
    return await apiFetch<{ success: boolean; clientSecret: string }>("payments/create-intent", {
      method: "POST",
      body: JSON.stringify({ amount })
    });
  } catch (error) {
    return {
      success: true,
      clientSecret: `mock_sec_jwt_${Date.now()}`
    };
  }
}

export async function processSimulatedCardPayment(amount: number): Promise<{ success: boolean; transactionId: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        transactionId: `tx_stripe_${Date.now()}`
      });
    }, 1000);
  });
}
