import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { mobileStorage, removeStoredKey } from "../lib/mobile-storage";
import { sendOtp, verifyOtp, registerEmail, loginEmail, loginGoogle } from "../services/auth.service";
import { getUserProfile, updateUserProfile } from "../services/user.service";
import { User } from "@instant_foodiev1/shared";
import { router } from "expo-router";

type AuthContextType = {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  login: (phone: string) => Promise<{ success: boolean; message: string }>;
  verifyOtpCode: (phone: string, otp: string) => Promise<boolean>;
  emailRegister: (name: string, email: string, password: string) => Promise<boolean>;
  emailLogin: (email: string, password: string) => Promise<boolean>;
  googleAuthLogin: (idToken: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateWalletLocally: (wallet: User["wallet"]) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize and check persisted session on boot
  useEffect(() => {
    try {
      const persistedToken = mobileStorage.getString("user_token") ?? null;
      const persistedUserStr = mobileStorage.getString("user_data") ?? null;
      
      if (persistedToken && persistedUserStr) {
        setToken(persistedToken);
        setUser(JSON.parse(persistedUserStr));
      }
    } catch (e) {
      console.warn("Failed to load persisted auth state", e);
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
      const user = payload.user;

      if (tokens?.accessToken && user) {
        const fullUserObj: User = {
          _id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email || "",
          role: "user",
          addresses: user.addresses || [],
          wallet: user.wallet || {
            balance: 150.00,
            transactions: []
          },
          loyaltyPoints: user.loyaltyPoints ?? 350,
          isActive: user.isActive ?? true,
          createdAt: user.createdAt || new Date().toISOString(),
          updatedAt: user.updatedAt || new Date().toISOString()
        };

        setToken(tokens.accessToken);
        setUser(fullUserObj);
        mobileStorage.set("user_token", tokens.accessToken);
        mobileStorage.set("user_data", JSON.stringify(fullUserObj));
        return true;
      }
      return false;
    } catch (error) {
      console.error("OTP verification error:", error);
      throw error;
    }
  }, []);

  const emailRegister = useCallback(async (name: string, email: string, password: string) => {
    try {
      const res = await registerEmail(name, email, password);
      const payload = (res as any).data || res;
      const tokens = payload.tokens;
      const user = payload.user;

      if (tokens?.accessToken && user) {
        const fullUserObj: User = {
          _id: user._id,
          name: user.name,
          phone: user.phone || "",
          email: user.email || "",
          role: "user",
          addresses: user.addresses || [],
          wallet: user.wallet || {
            balance: 150.00,
            transactions: []
          },
          loyaltyPoints: user.loyaltyPoints ?? 350,
          isActive: user.isActive ?? true,
          createdAt: user.createdAt || new Date().toISOString(),
          updatedAt: user.updatedAt || new Date().toISOString()
        };

        setToken(tokens.accessToken);
        setUser(fullUserObj);
        mobileStorage.set("user_token", tokens.accessToken);
        mobileStorage.set("user_data", JSON.stringify(fullUserObj));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Email registration error:", error);
      throw error;
    }
  }, []);

  const emailLogin = useCallback(async (email: string, password: string) => {
    try {
      const res = await loginEmail(email, password);
      const payload = (res as any).data || res;
      const tokens = payload.tokens;
      const user = payload.user;

      if (tokens?.accessToken && user) {
        const fullUserObj: User = {
          _id: user._id,
          name: user.name,
          phone: user.phone || "",
          email: user.email || "",
          role: "user",
          addresses: user.addresses || [],
          wallet: user.wallet || {
            balance: 150.00,
            transactions: []
          },
          loyaltyPoints: user.loyaltyPoints ?? 350,
          isActive: user.isActive ?? true,
          createdAt: user.createdAt || new Date().toISOString(),
          updatedAt: user.updatedAt || new Date().toISOString()
        };

        setToken(tokens.accessToken);
        setUser(fullUserObj);
        mobileStorage.set("user_token", tokens.accessToken);
        mobileStorage.set("user_data", JSON.stringify(fullUserObj));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Email login error:", error);
      throw error;
    }
  }, []);

  const googleAuthLogin = useCallback(async (idToken: string) => {
    try {
      const res = await loginGoogle(idToken);
      const payload = (res as any).data || res;
      const tokens = payload.tokens;
      const user = payload.user;

      if (tokens?.accessToken && user) {
        const fullUserObj: User = {
          _id: user._id,
          name: user.name,
          phone: user.phone || "",
          email: user.email || "",
          role: "user",
          addresses: user.addresses || [],
          wallet: user.wallet || {
            balance: 150.00,
            transactions: []
          },
          loyaltyPoints: user.loyaltyPoints ?? 350,
          isActive: user.isActive ?? true,
          createdAt: user.createdAt || new Date().toISOString(),
          updatedAt: user.updatedAt || new Date().toISOString()
        };

        setToken(tokens.accessToken);
        setUser(fullUserObj);
        mobileStorage.set("user_token", tokens.accessToken);
        mobileStorage.set("user_data", JSON.stringify(fullUserObj));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Google Auth login error:", error);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    removeStoredKey("user_token");
    removeStoredKey("user_data");
    router.replace("/(auth)/login");
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    try {
      const updatedUser = await updateUserProfile(data);
      setUser(updatedUser);
      mobileStorage.set("user_data", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Profile update error:", error);
      throw error;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const freshUser = await getUserProfile();
      setUser(freshUser);
      mobileStorage.set("user_data", JSON.stringify(freshUser));
    } catch (error) {
      console.warn("Failed to refresh user profile from server:", error);
    }
  }, [token]);

  const updateWalletLocally = useCallback((wallet: User["wallet"]) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updated = { ...prevUser, wallet };
      mobileStorage.set("user_data", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isLoading,
      login,
      verifyOtpCode,
      emailRegister,
      emailLogin,
      googleAuthLogin,
      logout,
      updateProfile,
      refreshProfile,
      updateWalletLocally
    }),
    [token, user, isLoading, login, verifyOtpCode, emailRegister, emailLogin, googleAuthLogin, logout, updateProfile, refreshProfile, updateWalletLocally]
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
