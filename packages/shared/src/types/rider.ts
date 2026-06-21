// ============================================================
// Rider Types
// ============================================================

export const VEHICLE_TYPES = ["bicycle", "motorcycle", "car", "scooter"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export interface RiderDocument {
  type: string;
  url: string;
  verified: boolean;
}

export interface GeoLocation {
  lat: number;
  lng: number;
}

export interface RiderEarnings {
  today: number;
  week: number;
  total: number;
}

export interface WithdrawalRequest {
  _id?: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  processedAt?: string;
}

export interface Rider {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  vehicleType: VehicleType;
  vehicleNumber: string;
  licenseNumber: string;
  documents: RiderDocument[];
  isAvailable: boolean;
  isApproved: boolean;
  currentLocation: GeoLocation;
  earnings: RiderEarnings;
  withdrawalRequests: WithdrawalRequest[];
  rating: number;
  totalRatings: number;
  fcmToken?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateRiderInput = Pick<
  Rider,
  "name" | "phone" | "vehicleType" | "vehicleNumber" | "licenseNumber"
> & {
  email?: string;
};
