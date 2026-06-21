// ============================================================
// API Response Types
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    role: string;
  };
  tokens: AuthTokens;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  activeRiders: number;
  registeredUsers: number;
  totalRestaurants: number;
  ordersToday: number;
  revenueToday: number;
  pendingApprovals: {
    riders: number;
    restaurants: number;
  };
}

export interface RestaurantDashboardStats {
  ordersToday: number;
  revenueToday: number;
  pendingOrders: number;
  averageRating: number;
  popularItems: Array<{ name: string; count: number }>;
}
