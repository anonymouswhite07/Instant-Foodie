// ============================================================
// User Types
// ============================================================

export interface Address {
  _id?: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  isDefault?: boolean;
}

export interface WalletTransaction {
  _id?: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  orderId?: string;
  createdAt: string;
}

export interface Wallet {
  balance: number;
  transactions: WalletTransaction[];
}

export interface User {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  addresses: Address[];
  wallet: Wallet;
  loyaltyPoints: number;
  fcmToken?: string;
  isActive: boolean;
  role: "user";
  createdAt: string;
  updatedAt: string;
}

export type CreateUserInput = Pick<User, "name" | "phone"> & {
  email?: string;
};

export type UpdateUserInput = Partial<Pick<User, "name" | "email" | "avatar">>;
