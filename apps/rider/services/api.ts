import { mobileStorage } from "../lib/mobile-storage";
import { 
  Rider, 
  Order, 
  OrderStatus,
  PaymentMethod,
  OrderItem,
  CreateRiderInput
} from "@instant_foodiev1/shared";

// Base API configuration
const BASE_URL = process.env.EXPO_PUBLIC_SERVER_URL || "http://localhost:3000";

// Global sandbox mode flag
let isSandboxMode = process.env.EXPO_PUBLIC_USE_SANDBOX === "true";

export function getIsSandboxMode() {
  return isSandboxMode;
}

export function setSandboxMode(enabled: boolean) {
  isSandboxMode = enabled;
}

// ----------------------------------------------------
// Core Mock Sandbox Data Store
// ----------------------------------------------------

export const MOCK_RIDER: Rider = {
  _id: "rider_123",
  name: "Marcus Speed",
  phone: "+1 555-0999",
  email: "marcus.speed@example.com",
  avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
  vehicleType: "motorcycle",
  vehicleNumber: "MOTO-777",
  licenseNumber: "DL-90823411",
  documents: [
    { type: "license", url: "https://example.com/license.jpg", verified: true },
    { type: "insurance", url: "https://example.com/insurance.jpg", verified: true }
  ],
  isAvailable: false,
  isApproved: true,
  currentLocation: { lat: 34.0522, lng: -118.2437 },
  earnings: {
    today: 0.00,
    week: 145.50,
    total: 820.00
  },
  withdrawalRequests: [
    {
      _id: "wd_001",
      amount: 80.00,
      status: "approved",
      requestedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      processedAt: new Date(Date.now() - 86400000 * 2 + 3600000).toISOString()
    }
  ],
  rating: 4.9,
  totalRatings: 42,
  isActive: true,
  createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  updatedAt: new Date().toISOString()
};

export const MOCK_AVAILABLE_ORDERS: Order[] = [
  {
    _id: "order_mock_1",
    userId: "user_1",
    restaurantId: "rest_1",
    restaurantName: "La Piazza Bella",
    items: [
      {
        menuItemId: "item_p1",
        name: "Truffle Mushroom Pizza",
        qty: 2,
        price: 16.99,
        addOns: []
      }
    ],
    status: "ready", // Ready for pickup
    statusTimeline: [
      { status: "placed", time: new Date(Date.now() - 1800000).toISOString() },
      { status: "accepted", time: new Date(Date.now() - 1500000).toISOString() },
      { status: "preparing", time: new Date(Date.now() - 1200000).toISOString() },
      { status: "ready", time: new Date(Date.now() - 200000).toISOString() }
    ],
    deliveryAddress: {
      lat: 34.0535,
      lng: -118.2445,
      address: "45 Corso Roma St, Foodville, CA 90210" // Restaurant address
    },
    // We repurpose customerAddress as standard flat string for convenience
    payment: {
      method: "wallet",
      status: "completed"
    },
    subtotal: 33.98,
    deliveryFee: 4.99,
    discount: 0,
    total: 38.97,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: "order_mock_2",
    userId: "user_2",
    restaurantId: "rest_2",
    restaurantName: "Burger Craft & Co",
    items: [
      {
        menuItemId: "item_b1",
        name: "The Beast Signature Burger",
        qty: 1,
        price: 12.99,
        addOns: [{ name: "Add Fried Organic Egg", price: 1.50 }]
      }
    ],
    status: "ready",
    statusTimeline: [
      { status: "placed", time: new Date(Date.now() - 1200000).toISOString() },
      { status: "preparing", time: new Date(Date.now() - 900000).toISOString() },
      { status: "ready", time: new Date(Date.now() - 100000).toISOString() }
    ],
    deliveryAddress: {
      lat: 34.0510,
      lng: -118.2420,
      address: "102 Burger Alley, Foodville, CA 90210"
    },
    payment: {
      method: "cash",
      status: "pending"
    },
    subtotal: 14.49,
    deliveryFee: 3.50,
    discount: 2.00,
    total: 15.99,
    createdAt: new Date(Date.now() - 1200000).toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const MOCK_CLAIMED_ORDERS: Order[] = [];

export const MOCK_COMPLETED_ORDERS: Order[] = [
  {
    _id: "order_hist_1",
    userId: "user_9",
    restaurantId: "rest_3",
    restaurantName: "Kyoto Sakura Sushi",
    riderId: "rider_123",
    riderName: "Marcus Speed",
    items: [
      {
        menuItemId: "item_s1",
        name: "Premium Dragon Roll (8pcs)",
        qty: 1,
        price: 19.99,
        addOns: []
      }
    ],
    status: "delivered",
    statusTimeline: [
      { status: "placed", time: new Date(Date.now() - 86400000).toISOString() },
      { status: "picked", time: new Date(Date.now() - 86400000 + 1200000).toISOString() },
      { status: "delivered", time: new Date(Date.now() - 86400000 + 2000000).toISOString() }
    ],
    deliveryAddress: {
      lat: 34.0540,
      lng: -118.2460,
      address: "50 Sakura Plaza, Foodville, CA 90210"
    },
    payment: {
      method: "wallet",
      status: "completed"
    },
    subtotal: 19.99,
    deliveryFee: 5.00,
    discount: 0,
    total: 24.99,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  }
];

// Helper to simulate incoming order alerts dynamically in Sandbox Mode
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    if (isSandboxMode && MOCK_RIDER.isAvailable && MOCK_AVAILABLE_ORDERS.length < 3 && MOCK_CLAIMED_ORDERS.length === 0) {
      const nextId = `order_sim_${Date.now()}`;
      const restNames = ["La Piazza Bella", "Burger Craft & Co", "Kyoto Sakura Sushi", "Taco Loco Mexicano"];
      const randomName = restNames[Math.floor(Math.random() * restNames.length)];
      
      const newOffer: Order = {
        _id: nextId,
        userId: "user_sim_99",
        restaurantId: "rest_sim_99",
        restaurantName: randomName,
        items: [
          {
            menuItemId: "item_sim_99",
            name: "Chef Specialty Combo Offer",
            qty: Math.floor(Math.random() * 2) + 1,
            price: 15.50,
            addOns: []
          }
        ],
        status: "ready",
        statusTimeline: [
          { status: "placed", time: new Date().toISOString() },
          { status: "ready", time: new Date().toISOString() }
        ],
        deliveryAddress: {
          lat: 34.0522 + (Math.random() - 0.5) * 0.02,
          lng: -118.2437 + (Math.random() - 0.5) * 0.02,
          address: `${Math.floor(Math.random() * 500) + 1} Delivery Lane, Foodville, CA`
        },
        payment: {
          method: "wallet",
          status: "completed"
        },
        subtotal: 15.50,
        deliveryFee: 4.50,
        discount: 0,
        total: 20.00,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      MOCK_AVAILABLE_ORDERS.push(newOffer);
      console.log(`[Sandbox Engine] Dispatched a new delivery offer order alert: ${randomName}`);
    }
  }, 25000); // Check and offer a new order alert every 25 seconds if driver is Online
}

// ----------------------------------------------------
// Wrapped Fetch Request Core
// ----------------------------------------------------

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = mobileStorage.getString("rider_token");

  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers
  };

  const url = `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  if (isSandboxMode) {
    return handleMockRoute<T>(path, options);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout to allow local network cold starts

    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.message || `HTTP ${response.status} Error`);
    }

    return await response.json() as T;
  } catch (error) {
    if (process.env.EXPO_PUBLIC_USE_SANDBOX === "true") {
      console.warn(`[API Client Rider] Connection failed to ${url}. Activating offline sandbox engine.`, error);
      isSandboxMode = true;
      return handleMockRoute<T>(path, options);
    }
    console.error(`[API Client Rider] Connection failed to ${url}.`, error);
    throw error;
  }
}

// ----------------------------------------------------
// Mock Request Router for Sandbox Mode
// ----------------------------------------------------

function handleMockRoute<T>(path: string, options: RequestInit): T {
  const method = (options.method || "GET").toUpperCase();
  const urlParts = path.split("?")[0].split("/").filter(Boolean);

  // POST /auth/send-otp or /auth/rider/send-otp
  if (
    urlParts[0] === "auth" &&
    ((urlParts[1] === "rider" && urlParts[2] === "send-otp") || urlParts[1] === "send-otp") &&
    method === "POST"
  ) {
    return { success: true, message: "OTP code sent to delivery phone number (Sandbox)" } as any;
  }

  // POST /auth/verify-otp or /auth/rider/verify-otp
  if (
    urlParts[0] === "auth" &&
    ((urlParts[1] === "rider" && urlParts[2] === "verify-otp") || urlParts[1] === "verify-otp") &&
    method === "POST"
  ) {
    const body = JSON.parse(options.body as string || "{}");
    
    // Developer bypass with "123456"
    if (body.otp === "123456" || body.otp === "000000" || body.otp) {
      const hasRegistered = mobileStorage.getString("rider_data") !== undefined;
      
      mobileStorage.set("rider_token", "mock_rider_jwt_token_123");
      if (hasRegistered) {
        return {
          success: true,
          tokens: { accessToken: "mock_rider_jwt_token_123" },
          rider: MOCK_RIDER
        } as any;
      } else {
        // First login -> requires registration fields
        return {
          success: true,
          tokens: { accessToken: "mock_rider_jwt_token_123" },
          rider: null // No profile document yet
        } as any;
      }
    }
    throw new Error("Invalid OTP code. Enter '123456' to bypass registration checks.");
  }

  // POST /auth/register or /auth/rider/register
  if (
    urlParts[0] === "auth" &&
    ((urlParts[1] === "rider" && urlParts[2] === "register") || urlParts[1] === "register") &&
    method === "POST"
  ) {
    const body = JSON.parse(options.body as string || "{}") as CreateRiderInput;
    
    const newProfile: Rider = {
      ...MOCK_RIDER,
      name: body.name,
      phone: body.phone,
      email: body.email,
      vehicleType: body.vehicleType,
      vehicleNumber: body.vehicleNumber,
      licenseNumber: body.licenseNumber,
      isAvailable: false,
      isApproved: true
    };

    Object.assign(MOCK_RIDER, newProfile);
    mobileStorage.set("rider_data", JSON.stringify(MOCK_RIDER));

    return {
      success: true,
      rider: MOCK_RIDER
    } as any;
  }

  // GET /rider/profile
  if (urlParts[0] === "rider" && urlParts[1] === "profile" && method === "GET") {
    return { success: true, rider: MOCK_RIDER } as any;
  }

  // PUT /rider/profile
  if (urlParts[0] === "rider" && urlParts[1] === "profile" && method === "PUT") {
    const body = JSON.parse(options.body as string || "{}");
    Object.assign(MOCK_RIDER, body);
    mobileStorage.set("rider_data", JSON.stringify(MOCK_RIDER));
    return { success: true, rider: MOCK_RIDER } as any;
  }

  // POST /rider/profile/payout
  if (urlParts[0] === "rider" && urlParts[1] === "profile" && urlParts[2] === "payout" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    const amount = Number(body.amount || 0);

    const newRequest = {
      _id: `wd_${Date.now()}`,
      amount,
      status: "pending" as const,
      requestedAt: new Date().toISOString()
    };

    MOCK_RIDER.withdrawalRequests.unshift(newRequest);
    MOCK_RIDER.earnings.week -= amount; // Deduct from current weekly balance
    mobileStorage.set("rider_data", JSON.stringify(MOCK_RIDER));

    return { success: true, withdrawalRequests: MOCK_RIDER.withdrawalRequests, earnings: MOCK_RIDER.earnings } as any;
  }

  // GET /orders/rider/available
  if (urlParts[0] === "orders" && urlParts[1] === "rider" && urlParts[2] === "available" && method === "GET") {
    return { success: true, data: MOCK_AVAILABLE_ORDERS } as any;
  }

  // GET /orders/rider/active
  if (urlParts[0] === "orders" && urlParts[1] === "rider" && urlParts[2] === "active" && method === "GET") {
    return { success: true, data: MOCK_CLAIMED_ORDERS } as any;
  }

  // POST /orders/:id/claim
  if (urlParts[0] === "orders" && urlParts[2] === "claim" && method === "POST") {
    const orderId = urlParts[1];
    const availableIndex = MOCK_AVAILABLE_ORDERS.findIndex(o => o._id === orderId);
    
    if (availableIndex === -1) {
      throw new Error("Order offer not found or already claimed by another driver.");
    }

    const claimedOrder = MOCK_AVAILABLE_ORDERS[availableIndex];
    MOCK_AVAILABLE_ORDERS.splice(availableIndex, 1); // Remove from offer lists
    
    claimedOrder.status = "accepted";
    claimedOrder.riderId = MOCK_RIDER._id;
    claimedOrder.riderName = MOCK_RIDER.name;
    claimedOrder.statusTimeline.push({
      status: "accepted",
      time: new Date().toISOString()
    });

    MOCK_CLAIMED_ORDERS.push(claimedOrder);
    return { success: true, order: claimedOrder } as any;
  }

  // PUT /orders/:id/status
  if (urlParts[0] === "orders" && urlParts[2] === "status" && method === "PUT") {
    const orderId = urlParts[1];
    const body = JSON.parse(options.body as string || "{}");
    const status = body.status as OrderStatus;

    const activeOrder = MOCK_CLAIMED_ORDERS.find(o => o._id === orderId);
    if (!activeOrder) {
      throw new Error("Active delivery order not found.");
    }

    activeOrder.status = status;
    activeOrder.statusTimeline.push({
      status,
      time: new Date().toISOString()
    });

    // If marked delivered -> complete earnings calculation
    if (status === "delivered") {
      const payoutAmount = Number(activeOrder.deliveryFee) + 2.00; // base + tips
      
      MOCK_RIDER.earnings.today += payoutAmount;
      MOCK_RIDER.earnings.week += payoutAmount;
      MOCK_RIDER.earnings.total += payoutAmount;
      mobileStorage.set("rider_data", JSON.stringify(MOCK_RIDER));

      // Remove from active claimed and place into history
      const activeIdx = MOCK_CLAIMED_ORDERS.findIndex(o => o._id === orderId);
      if (activeIdx !== -1) {
        MOCK_CLAIMED_ORDERS.splice(activeIdx, 1);
      }
      MOCK_COMPLETED_ORDERS.unshift(activeOrder);
    }

    return { success: true, order: activeOrder } as any;
  }

  // GET /rider/earnings
  if (urlParts[0] === "rider" && urlParts[1] === "earnings" && method === "GET") {
    return {
      success: true,
      earnings: MOCK_RIDER.earnings,
      history: MOCK_COMPLETED_ORDERS
    } as any;
  }

  throw new Error(`Route mock handler not found for Rider endpoint path: ${path}`);
}
