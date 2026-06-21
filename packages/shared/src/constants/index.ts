// ============================================================
// Shared Constants
// ============================================================

/** Order status flow — valid transitions */
export const ORDER_STATUS_FLOW: Record<string, string[]> = {
  placed: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["picked"],
  picked: ["delivered"],
  delivered: [],
  cancelled: [],
};

/** Default platform commission percentage */
export const DEFAULT_COMMISSION = 15;

/** Default delivery fee */
export const DEFAULT_DELIVERY_FEE = 40;

/** OTP expiry in seconds */
export const OTP_EXPIRY_SECONDS = 300; // 5 minutes

/** Max distance in km to search for nearby riders */
export const MAX_RIDER_SEARCH_RADIUS_KM = 10;

/** Time in seconds for restaurant to accept an order before auto-reject */
export const ORDER_ACCEPT_TIMEOUT_SECONDS = 60;

/** Time in seconds for rider to accept a delivery request */
export const RIDER_ACCEPT_TIMEOUT_SECONDS = 30;

/** Loyalty points earned per order (per 100 currency units spent) */
export const LOYALTY_POINTS_PER_100 = 10;

/** Socket.io event names */
export const SOCKET_EVENTS = {
  // Order events
  ORDER_NEW: "order:new",
  ORDER_STATUS_UPDATE: "order:status-update",
  ORDER_ASSIGNED: "order:assigned",

  // Rider events
  RIDER_LOCATION_UPDATE: "rider:location-update",
  RIDER_NEW_REQUEST: "rider:new-request",
  RIDER_REQUEST_TIMEOUT: "rider:request-timeout",

  // Restaurant events
  RESTAURANT_NEW_ORDER: "restaurant:new-order",
  RESTAURANT_ORDER_UPDATE: "restaurant:order-update",

  // Admin events
  ADMIN_STATS_UPDATE: "admin:stats-update",

  // Connection events
  JOIN_ROOM: "join-room",
  LEAVE_ROOM: "leave-room",
} as const;

/** Room name generators */
export const ROOMS = {
  order: (orderId: string) => `order:${orderId}`,
  restaurant: (restaurantId: string) => `restaurant:${restaurantId}`,
  rider: (riderId: string) => `rider:${riderId}`,
  admin: () => "admin:dashboard",
} as const;
