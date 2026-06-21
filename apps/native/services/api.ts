import { mobileStorage } from "../lib/mobile-storage";
import { 
  Restaurant, 
  MenuItem, 
  Category, 
  Order, 
  User, 
  Coupon,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  OrderItem,
  StatusTimeline
} from "@instant_foodiev1/shared";

// Base API configurations
const BASE_URL = process.env.EXPO_PUBLIC_SERVER_URL || "http://localhost:3000";

// Global state to track whether we've switched to local sandbox demo mode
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

export const MOCK_USER: User = {
  _id: "user_123",
  name: "Jonathan Doe",
  phone: "+1 555-0199",
  email: "jonathan.doe@example.com",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
  addresses: [
    {
      _id: "addr_1",
      label: "Home",
      address: "123 Gourmet Boulevard, Apt 4B, Foodville, CA 90210",
      isDefault: true,
      lat: 34.0522,
      lng: -118.2437
    },
    {
      _id: "addr_2",
      label: "Work",
      address: "888 Tech Way, Block C, Silicon City, CA 94043",
      isDefault: false,
      lat: 37.7749,
      lng: -122.4194
    }
  ],
  wallet: {
    balance: 150.00,
    transactions: [
      {
        _id: "tx_001",
        amount: 50.00,
        type: "credit",
        description: "Dev Sandbox Gift Balance",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        _id: "tx_002",
        amount: -22.50,
        type: "debit",
        description: "Order #IF-9082",
        createdAt: new Date(Date.now() - 86400000).toISOString()
      }
    ]
  },
  loyaltyPoints: 350,
  isActive: true,
  role: "user",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

export const MOCK_CATEGORIES: Category[] = [
  { _id: "cat_pizza", name: "Pizza", icon: "pizza", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_burger", name: "Burgers", icon: "hamburger", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_sushi", name: "Sushi", icon: "fish", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_dessert", name: "Desserts", icon: "ice-cream", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_asian", name: "Asian", icon: "bowl-rice", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_mexican", name: "Mexican", icon: "taco", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_drinks", name: "Beverages", icon: "wine-glass", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { _id: "cat_healthy", name: "Healthy", icon: "leaf", isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
];

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    _id: "rest_1",
    name: "La Piazza Bella",
    description: "Authentic wood-fired Neapolitan pizzas, freshly rolled pasta, and signature Italian garlic knots.",
    logo: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
    owner: {
      name: "Giovanni Rossi",
      email: "giovanni@rossi.com"
    },
    address: "45 Corso Roma St, Foodville, CA 90210",
    lat: 34.0535,
    lng: -118.2445,
    city: "Foodville",
    categories: ["Pizza", "Italian", "Pasta"],
    cuisines: ["Italian", "Tuscan"],
    rating: 4.8,
    totalRatings: 180,
    isOpen: true,
    isApproved: true,
    commission: 15,
    openingHours: {
      open: "10:00",
      close: "23:00"
    },
    estimatedDeliveryTime: 25,
    isHoliday: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: "rest_2",
    name: "Burger Craft & Co",
    description: "Gourmet smash burgers with organic grass-fed beef, artisanal brioche buns, and double melted cheddar.",
    logo: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600",
    owner: {
      name: "Bob Builder",
      email: "bob@burgers.com"
    },
    address: "102 Burger Alley, Foodville, CA 90210",
    lat: 34.0510,
    lng: -118.2420,
    city: "Foodville",
    categories: ["Burgers", "Fast Food", "Sides"],
    cuisines: ["American", "Gourmet"],
    rating: 4.6,
    totalRatings: 320,
    isOpen: true,
    isApproved: true,
    commission: 12,
    openingHours: {
      open: "11:00",
      close: "22:30"
    },
    estimatedDeliveryTime: 20,
    isHoliday: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: "rest_3",
    name: "Kyoto Sakura Sushi",
    description: "Premium sashimi grade cuts, hand-crafted nigiri, chef specialty dragon rolls, and warm matching miso soups.",
    logo: "https://images.unsplash.com/photo-1563612116625-3012372fccbc?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600",
    owner: {
      name: "Sato Kyoto",
      email: "sato@sakurasushi.com"
    },
    address: "50 Sakura Plaza, Foodville, CA 90210",
    lat: 34.0540,
    lng: -118.2460,
    city: "Foodville",
    categories: ["Sushi", "Asian", "Healthy"],
    cuisines: ["Japanese", "Sushi"],
    rating: 4.9,
    totalRatings: 450,
    isOpen: true,
    isApproved: true,
    commission: 18,
    openingHours: {
      open: "12:00",
      close: "22:00"
    },
    estimatedDeliveryTime: 35,
    isHoliday: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: "rest_4",
    name: "Taco Loco Mexicano",
    description: "Crispy street tacos, overflowing burritos, and creamy fresh guacamole made to order daily.",
    logo: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?auto=format&fit=crop&q=80&w=600",
    owner: {
      name: "Carlos Taco",
      email: "carlos@tacoloco.com"
    },
    address: "77 Fiesta Way, Foodville, CA 90210",
    lat: 34.0501,
    lng: -118.2405,
    city: "Foodville",
    categories: ["Mexican", "Healthy"],
    cuisines: ["Mexican", "Tex-Mex"],
    rating: 4.4,
    totalRatings: 110,
    isOpen: true,
    isApproved: true,
    commission: 10,
    openingHours: {
      open: "09:00",
      close: "21:00"
    },
    estimatedDeliveryTime: 22,
    isHoliday: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const MOCK_MENU_ITEMS: Record<string, MenuItem[]> = {
  "rest_1": [
    {
      _id: "item_p1",
      restaurantId: "rest_1",
      categoryId: "cat_pizza",
      name: "Truffle Mushroom Pizza",
      description: "Rich white truffle oil base, freshly sliced wild shiitake mushrooms, buffalo mozzarella, and fresh arugula.",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400",
      price: 18.99,
      discountPrice: 16.99,
      isVeg: true,
      isAvailable: true,
      addOns: [
        { name: "Extra Buffalo Mozzarella", price: 2.50 },
        { name: "Gluten-Free Cauliflower Crust", price: 3.00 },
        { name: "Spicy Honey Drizzle", price: 1.00 }
      ],
      tags: ["Signature", "Best Seller"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "item_p2",
      restaurantId: "rest_1",
      categoryId: "cat_pizza",
      name: "Double Pepperoni Feast",
      description: "Tangy San Marzano tomato sauce, double pepperoni slices, loaded mozzarella, and fresh basil.",
      image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=400",
      price: 16.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Extra Pepperoni", price: 2.00 },
        { name: "Stuffed Cheese Crust", price: 3.50 }
      ],
      tags: ["Popular"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "item_p3",
      restaurantId: "rest_1",
      categoryId: "cat_pizza",
      name: "Classic Margherita",
      description: "San Marzano tomatoes, fresh sliced mozzarella, extra virgin olive oil, and sweet basil leaves.",
      image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&q=80&w=400",
      price: 14.50,
      isVeg: true,
      isAvailable: true,
      addOns: [
        { name: "Fresh Garlic Puree", price: 0.50 }
      ],
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  "rest_2": [
    {
      _id: "item_b1",
      restaurantId: "rest_2",
      categoryId: "cat_burger",
      name: "The Beast Signature Burger",
      description: "Double smashed prime beef patties, applewood bacon, melting triple-aged cheddar, and caramelized onions.",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400",
      price: 14.99,
      discountPrice: 12.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Add Fried Organic Egg", price: 1.50 },
        { name: "Extra Sliced Bacon Stripe", price: 2.00 },
        { name: "Add Creamy Avocado", price: 1.50 }
      ],
      tags: ["Signature", "Best Seller"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "item_b2",
      restaurantId: "rest_2",
      categoryId: "cat_burger",
      name: "Crispy Truffle Chicken Burger",
      description: "Golden buttermilk fried chicken thigh, fresh shredded lettuce, dill pickles, and house truffle aioli.",
      image: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&q=80&w=400",
      price: 13.50,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Spicy Ghost Pepper Rub", price: 0.75 },
        { name: "Extra Cheese Slice", price: 1.00 }
      ],
      tags: ["Popular"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "item_b3",
      restaurantId: "rest_2",
      categoryId: "cat_healthy",
      name: "Smoked Quinoa Veggie Burger",
      description: "Hand-pattied organic red quinoa, black beans, sweet corn, melted provolone, and tomato.",
      image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=400",
      price: 12.99,
      isVeg: true,
      isAvailable: true,
      addOns: [
        { name: "Gluten-Free Lettuce Wrap", price: 0.00 }
      ],
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  "rest_3": [
    {
      _id: "item_s1",
      restaurantId: "rest_3",
      categoryId: "cat_sushi",
      name: "Premium Dragon Roll (8pcs)",
      description: "Crispy tempura shrimp and cucumber inside, layered with avocado, unagi (eel), and sweet unagi soy glaze.",
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=400",
      price: 19.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Add Spicy Mayo Cup", price: 0.50 },
        { name: "Extra Wasabi", price: 0.50 }
      ],
      tags: ["Signature", "Best Seller"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "item_s2",
      restaurantId: "rest_3",
      categoryId: "cat_sushi",
      name: "Salmon Lover Combo",
      description: "4 pieces of salmon nigiri, 4 pieces of spicy salmon maki roll, and 3 pieces of premium Atlantic salmon sashimi.",
      image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&q=80&w=400",
      price: 22.50,
      discountPrice: 19.50,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Sub Black Rice", price: 1.50 }
      ],
      tags: ["Popular"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  "rest_4": [
    {
      _id: "item_m1",
      restaurantId: "rest_4",
      categoryId: "cat_mexican",
      name: "Birria Street Tacos (3pcs)",
      description: "Slow-braised beef birria folded into warm corn tortillas with Chihuahua cheese, onions, served with lime.",
      image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=400",
      price: 13.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Extra Consume Broth Cup", price: 1.50 },
        { name: "Side of Guacamole", price: 2.00 }
      ],
      tags: ["Signature", "Best Seller"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]
};

export const MOCK_COUPONS: Coupon[] = [
  {
    _id: "coup_1",
    code: "FOODIE50",
    discountType: "percent",
    discountValue: 50,
    minOrderValue: 20,
    maxDiscount: 15,
    usageLimit: 1000,
    usedCount: 124,
    expiryDate: new Date(Date.now() + 86400000 * 30).toISOString(),
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: "coup_2",
    code: "INSTANT10",
    discountType: "flat",
    discountValue: 10,
    minOrderValue: 25,
    maxDiscount: 10,
    usageLimit: 500,
    usedCount: 32,
    expiryDate: new Date(Date.now() + 86400000 * 10).toISOString(),
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: "coup_3",
    code: "FREEDEL",
    discountType: "percent",
    discountValue: 100, // Used as delivery fee bypass indicator
    minOrderValue: 15,
    maxDiscount: 5,
    usageLimit: 2000,
    usedCount: 88,
    expiryDate: new Date(Date.now() + 86400000 * 15).toISOString(),
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    _id: "order_1",
    userId: "user_123",
    restaurantId: "rest_1",
    restaurantName: "La Piazza Bella",
    riderId: "rider_1",
    riderName: "Alex Rivera",
    items: [
      {
        menuItemId: "item_p1",
        name: "Truffle Mushroom Pizza",
        qty: 1,
        price: 16.99,
        addOns: [{ name: "Extra Buffalo Mozzarella", price: 2.50 }]
      }
    ],
    status: "preparing",
    statusTimeline: [
      { status: "placed", time: new Date(Date.now() - 600000).toISOString() },
      { status: "preparing", time: new Date(Date.now() - 300000).toISOString() }
    ],
    deliveryAddress: {
      lat: 34.0522,
      lng: -118.2437,
      address: "123 Gourmet Boulevard, Apt 4B"
    },
    payment: {
      method: "wallet",
      status: "completed",
      transactionId: "tx_002"
    },
    subtotal: 19.49,
    deliveryFee: 3.99,
    discount: 0,
    total: 23.48,
    createdAt: new Date(Date.now() - 600000).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString()
  },
  {
    _id: "order_2",
    userId: "user_123",
    restaurantId: "rest_2",
    restaurantName: "Burger Craft & Co",
    items: [
      {
        menuItemId: "item_b1",
        name: "The Beast Signature Burger",
        qty: 2,
        price: 12.99,
        addOns: []
      }
    ],
    status: "delivered",
    statusTimeline: [
      { status: "placed", time: new Date(Date.now() - 86400000 * 2).toISOString() },
      { status: "accepted", time: new Date(Date.now() - 86400000 * 2 + 100000).toISOString() },
      { status: "preparing", time: new Date(Date.now() - 86400000 * 2 + 300000).toISOString() },
      { status: "ready", time: new Date(Date.now() - 86400000 * 2 + 1000000).toISOString() },
      { status: "picked", time: new Date(Date.now() - 86400000 * 2 + 1200000).toISOString() },
      { status: "delivered", time: new Date(Date.now() - 86400000 * 2 + 1800000).toISOString() }
    ],
    deliveryAddress: {
      lat: 34.0522,
      lng: -118.2437,
      address: "123 Gourmet Boulevard, Apt 4B"
    },
    payment: {
      method: "cash",
      status: "completed"
    },
    subtotal: 25.98,
    deliveryFee: 4.50,
    discount: 5.00,
    total: 25.48,
    userRating: 5,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

// Helper to simulate order status updates in background timers
export function advanceOrderStatus(orderId: string) {
  const order = MOCK_ORDERS.find(o => o._id === orderId);
  if (!order) return;

  const orderStatuses: Order["status"][] = ["placed", "accepted", "preparing", "ready", "picked", "delivered"];
  const currentIndex = orderStatuses.indexOf(order.status);
  
  if (currentIndex !== -1 && currentIndex < orderStatuses.length - 1) {
    const nextStatus = orderStatuses[currentIndex + 1];
    order.status = nextStatus;
    order.statusTimeline.push({
      status: nextStatus,
      time: new Date().toISOString()
    });

    if (nextStatus === "picked") {
      order.riderId = "rider_mock_99";
      order.riderName = "Marcus Speed";
    }
  }
}

// Start a simulated background cycle to advance active order progress
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    MOCK_ORDERS.forEach(order => {
      if (order.status !== "delivered" && order.status !== "cancelled") {
        advanceOrderStatus(order._id);
      }
    });
  }, 45000); // Advance state every 45s for demo realism
}

// ----------------------------------------------------
// Wrapped Fetch Request Core
// ----------------------------------------------------

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = mobileStorage.getString("user_token");
  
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

  // If already flagged in Sandbox Mode, directly return mock responses to bypass network waits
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
      console.warn(`[API Client] Failed connection to ${url}. Activating seamless sandbox fallback.`, error);
      isSandboxMode = true; // Switch to sandbox mode for the remainder of this session
      return handleMockRoute<T>(path, options);
    }
    console.error(`[API Client] Failed connection to ${url}.`, error);
    throw error;
  }
}

// ----------------------------------------------------
// Mock Request Router for Sandbox Mode
// ----------------------------------------------------

function handleMockRoute<T>(path: string, options: RequestInit): T {
  const method = (options.method || "GET").toUpperCase();
  const urlParts = path.split("?")[0].split("/").filter(Boolean);
  
  // POST /auth/send-otp
  if (urlParts[0] === "auth" && urlParts[1] === "send-otp" && method === "POST") {
    return { success: true, message: "OTP sent successfully (Simulated)" } as any;
  }

  // POST /auth/email/register
  if (urlParts[0] === "auth" && urlParts[1] === "email" && urlParts[2] === "register" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    const newUser = {
      ...MOCK_USER,
      name: body.name,
      email: body.email,
    };
    mobileStorage.set("user_token", "mock_jwt_token_user_123");
    mobileStorage.set("user_data", JSON.stringify(newUser));
    return {
      success: true,
      tokens: {
        accessToken: "mock_jwt_token_user_123",
        refreshToken: "mock_jwt_refresh_token"
      },
      user: newUser
    } as any;
  }

  // POST /auth/email/login
  if (urlParts[0] === "auth" && urlParts[1] === "email" && urlParts[2] === "login" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    const newUser = {
      ...MOCK_USER,
      email: body.email,
    };
    mobileStorage.set("user_token", "mock_jwt_token_user_123");
    mobileStorage.set("user_data", JSON.stringify(newUser));
    return {
      success: true,
      tokens: {
        accessToken: "mock_jwt_token_user_123",
        refreshToken: "mock_jwt_refresh_token"
      },
      user: newUser
    } as any;
  }

  // POST /auth/google
  if (urlParts[0] === "auth" && urlParts[1] === "google" && method === "POST") {
    mobileStorage.set("user_token", "mock_jwt_token_user_123");
    mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
    return {
      success: true,
      tokens: {
        accessToken: "mock_jwt_token_user_123",
        refreshToken: "mock_jwt_refresh_token"
      },
      user: MOCK_USER
    } as any;
  }

  // POST /auth/verify-otp
  if (urlParts[0] === "auth" && urlParts[1] === "verify-otp" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    if (body.otp === "123456" || body.otp === "000000" || body.otp) {
      mobileStorage.set("user_token", "mock_jwt_token_user_123");
      mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
      return {
        success: true,
        tokens: {
          accessToken: "mock_jwt_token_user_123",
          refreshToken: "mock_jwt_refresh_token"
        },
        user: {
          _id: MOCK_USER._id,
          name: MOCK_USER.name,
          phone: MOCK_USER.phone,
          email: MOCK_USER.email,
          role: MOCK_USER.role
        }
      } as any;
    }
    throw new Error("Invalid OTP code. Enter '123456' for bypass.");
  }

  // GET /user/profile
  if (urlParts[0] === "user" && urlParts[1] === "profile" && method === "GET") {
    return { success: true, user: MOCK_USER } as any;
  }

  // PUT /user/profile
  if (urlParts[0] === "user" && urlParts[1] === "profile" && method === "PUT") {
    const body = JSON.parse(options.body as string || "{}");
    Object.assign(MOCK_USER, body);
    mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
    return { success: true, user: MOCK_USER } as any;
  }

  // POST /user/addresses
  if (urlParts[0] === "user" && urlParts[1] === "addresses" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    const newAddress = {
      _id: `addr_${Date.now()}`,
      ...body,
      isDefault: MOCK_USER.addresses.length === 0
    };
    MOCK_USER.addresses.push(newAddress);
    mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
    return { success: true, addresses: MOCK_USER.addresses } as any;
  }

  // DELETE /user/addresses/:id
  if (urlParts[0] === "user" && urlParts[1] === "addresses" && urlParts[2] && method === "DELETE") {
    const addrId = urlParts[2];
    MOCK_USER.addresses = MOCK_USER.addresses.filter(a => a._id !== addrId);
    mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
    return { success: true, addresses: MOCK_USER.addresses } as any;
  }

  // POST /user/wallet/topup
  if (urlParts[0] === "user" && urlParts[1] === "wallet" && urlParts[2] === "topup" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    const amount = Number(body.amount || 0);
    MOCK_USER.wallet.balance += amount;
    MOCK_USER.wallet.transactions.unshift({
      _id: `tx_${Date.now()}`,
      amount,
      type: "credit",
      description: "Wallet Reload (Mock Pay)",
      createdAt: new Date().toISOString()
    });
    mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
    return { success: true, wallet: MOCK_USER.wallet } as any;
  }

  // GET /categories
  if (urlParts[0] === "categories" && method === "GET") {
    return { success: true, data: MOCK_CATEGORIES } as any;
  }

  // GET /restaurants
  if (urlParts[0] === "restaurants" && !urlParts[1] && method === "GET") {
    return { success: true, data: MOCK_RESTAURANTS } as any;
  }

  // GET /restaurants/:id
  if (urlParts[0] === "restaurants" && urlParts[1] && method === "GET") {
    const id = urlParts[1];
    const restaurant = MOCK_RESTAURANTS.find(r => r._id === id);
    if (!restaurant) throw new Error("Restaurant not found");
    const items = MOCK_MENU_ITEMS[id] || [];
    return { success: true, data: { ...restaurant, menu: items } } as any;
  }

  // POST /orders
  if (urlParts[0] === "orders" && method === "POST") {
    const body = JSON.parse(options.body as string || "{}");
    const restProfile = MOCK_RESTAURANTS.find(r => r._id === body.restaurantId);
    const newOrder: Order = {
      _id: `order_${Date.now()}`,
      userId: MOCK_USER._id,
      restaurantId: body.restaurantId,
      restaurantName: restProfile?.name || "Partner Diner",
      items: body.items,
      status: "placed",
      statusTimeline: [{ status: "placed", time: new Date().toISOString() }],
      deliveryAddress: body.deliveryAddress,
      payment: {
        method: body.paymentMethod,
        status: "completed",
        transactionId: `tx_${Date.now()}`
      },
      subtotal: body.subtotal,
      deliveryFee: body.deliveryFee,
      discount: body.discount,
      total: body.total,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (body.paymentMethod === "wallet") {
      MOCK_USER.wallet.balance -= body.total;
      MOCK_USER.wallet.transactions.unshift({
        _id: `tx_${Date.now()}`,
        amount: -body.total,
        type: "debit",
        description: `Order Payment (${newOrder._id})`,
        createdAt: new Date().toISOString()
      });
      mobileStorage.set("user_data", JSON.stringify(MOCK_USER));
    }

    MOCK_ORDERS.unshift(newOrder);
    return { success: true, order: newOrder } as any;
  }

  // GET /orders
  if (urlParts[0] === "orders" && !urlParts[1] && method === "GET") {
    return { success: true, data: MOCK_ORDERS } as any;
  }

  // GET /orders/:id
  if (urlParts[0] === "orders" && urlParts[1] && method === "GET") {
    const order = MOCK_ORDERS.find(o => o._id === urlParts[1]);
    if (!order) throw new Error("Order not found");
    return { success: true, data: order } as any;
  }

  // POST /orders/:id/rate
  if (urlParts[0] === "orders" && urlParts[1] && urlParts[2] === "rate" && method === "POST") {
    const order = MOCK_ORDERS.find(o => o._id === urlParts[1]);
    if (!order) throw new Error("Order not found");
    const body = JSON.parse(options.body as string || "{}");
    order.userRating = body.rating;
    return { success: true, message: "Thank you for your rating!" } as any;
  }

  // GET /coupons/validate/:code
  if (urlParts[0] === "coupons" && urlParts[1] === "validate" && urlParts[2] && method === "GET") {
    const code = urlParts[2].toUpperCase();
    const coupon = MOCK_COUPONS.find(c => c.code === code && c.isActive);
    if (!coupon) throw new Error("Coupon code is invalid or expired.");
    return { success: true, coupon } as any;
  }

  throw new Error(`Route mock handler not found for path: ${path}`);
}
