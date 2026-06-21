import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { mobileStorage, removeStoredKey } from "../lib/mobile-storage";
import { sendOtp, verifyOtp, registerRider } from "../services/auth.service";
import { getRiderProfile, updateRiderProfile } from "../services/user.service";
import { Rider, CreateRiderInput } from "@instant_foodiev1/shared";
import { router } from "expo-router";

type AuthContextType = {
  token: string | null;
  rider: Rider | null;
  isLoading: boolean;
  login: (phone: string) => Promise<{ success: boolean; message: string }>;
  verifyOtpCode: (phone: string, otp: string) => Promise<{ registered: boolean }>;
  register: (input: CreateRiderInput) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<Rider>) => Promise<void>;
  refreshProfile: () => Promise<void>;
  toggleAvailability: () => Promise<void>;
  updateRiderLocally: (rider: Rider) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [rider, setRider] = useState<Rider | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load persisted session on app start
  useEffect(() => {
    try {
      const persistedToken = mobileStorage.getString("rider_token") ?? null;
      const persistedRiderStr = mobileStorage.getString("rider_data") ?? null;

      if (persistedToken && persistedRiderStr) {
        setToken(persistedToken);
        setRider(JSON.parse(persistedRiderStr));
      }
    } catch (e) {
      console.warn("Failed to load persisted rider auth state", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (phone: string) => {
    return sendOtp(phone);
  }, []);

  const verifyOtpCode = useCallback(async (phone: string, otp: string) => {
    try {
      const res = await verifyOtp(phone, otp);
      const payload = (res as any).data || res;
      const tokens = payload.tokens;
      const profile = payload.rider || payload.user;
      
      // If we got access tokens and there's a rider profile already
      if (tokens?.accessToken) {
        setToken(tokens.accessToken);
        mobileStorage.set("rider_token", tokens.accessToken);

        if (profile) {
          const fullRiderObj: Rider = {
            _id: profile._id,
            name: profile.name,
            phone: profile.phone,
            email: profile.email || "",
            avatar: profile.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
            vehicleType: profile.vehicleType || "motorcycle",
            vehicleNumber: profile.vehicleNumber || "",
            licenseNumber: profile.licenseNumber || "",
            documents: profile.documents || [],
            isAvailable: profile.isAvailable ?? false,
            isApproved: profile.isApproved ?? true,
            currentLocation: profile.currentLocation || { lat: 34.0522, lng: -118.2437 },
            earnings: profile.earnings || { today: 0.00, week: 0.00, total: 0.00 },
            withdrawalRequests: profile.withdrawalRequests || [],
            rating: profile.rating ?? 5.0,
            totalRatings: profile.totalRatings ?? 0,
            isActive: profile.isActive ?? true,
            createdAt: profile.createdAt || new Date().toISOString(),
            updatedAt: profile.updatedAt || new Date().toISOString()
          };

          setRider(fullRiderObj);
          mobileStorage.set("rider_data", JSON.stringify(fullRiderObj));
          return { registered: true };
        } else {
          // Tokens returned but no rider document exists yet -> needs registration
          return { registered: false };
        }
      }
      throw new Error("Failed to receive authentication tokens.");
    } catch (error) {
      console.error("Rider OTP verification error:", error);
      throw error;
    }
  }, []);

  const register = useCallback(async (input: CreateRiderInput) => {
    try {
      const res = await registerRider(input);
      if (res.rider) {
        const fullRiderObj: Rider = {
          _id: res.rider._id,
          name: res.rider.name,
          phone: res.rider.phone,
          email: res.rider.email,
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
          vehicleType: res.rider.vehicleType,
          vehicleNumber: res.rider.vehicleNumber,
          licenseNumber: res.rider.licenseNumber,
          documents: [],
          isAvailable: false,
          isApproved: true, // Auto-approved in sandbox dev environments
          currentLocation: { lat: 34.0522, lng: -118.2437 },
          earnings: { today: 0.00, week: 0.00, total: 0.00 },
          withdrawalRequests: [],
          rating: 5.0,
          totalRatings: 0,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        setRider(fullRiderObj);
        mobileStorage.set("rider_data", JSON.stringify(fullRiderObj));
      }
    } catch (error) {
      console.error("Rider profile registration error:", error);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setRider(null);
    removeStoredKey("rider_token");
    removeStoredKey("rider_data");
    router.replace("/(auth)/login");
  }, []);

  const updateProfile = useCallback(async (data: Partial<Rider>) => {
    try {
      const updatedRider = await updateRiderProfile(data);
      setRider(updatedRider);
      mobileStorage.set("rider_data", JSON.stringify(updatedRider));
    } catch (error) {
      console.error("Rider profile update error:", error);
      throw error;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const freshRider = await getRiderProfile();
      setRider(freshRider);
      mobileStorage.set("rider_data", JSON.stringify(freshRider));
    } catch (error) {
      console.warn("Failed to refresh rider profile from server:", error);
    }
  }, [token]);

  const toggleAvailability = useCallback(async () => {
    if (!rider) return;
    try {
      const nextAvailable = !rider.isAvailable;
      const updatedRider = await updateRiderProfile({ isAvailable: nextAvailable });
      setRider(updatedRider);
      mobileStorage.set("rider_data", JSON.stringify(updatedRider));
    } catch (error) {
      console.error("Rider toggle availability status error:", error);
      throw error;
    }
  }, [rider]);

  const updateRiderLocally = useCallback((updatedObj: Rider) => {
    setRider(updatedObj);
    mobileStorage.set("rider_data", JSON.stringify(updatedObj));
  }, []);

  const value = useMemo(
    () => ({
      token,
      rider,
      isLoading,
      login,
      verifyOtpCode,
      register,
      logout,
      updateProfile,
      refreshProfile,
      toggleAvailability,
      updateRiderLocally
    }),
    [
      token,
      rider,
      isLoading,
      login,
      verifyOtpCode,
      register,
      logout,
      updateProfile,
      refreshProfile,
      toggleAvailability,
      updateRiderLocally
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
