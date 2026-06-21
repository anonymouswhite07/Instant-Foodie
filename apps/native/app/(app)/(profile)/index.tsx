import React, { useEffect, useCallback } from "react";
import { View, Text, ScrollView, Image } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

export default function ProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();

  // Load newest profile balance upon navigating to sync wallets
  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const handleWalletPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(app)/(profile)/wallet");
  }, []);

  const handleAddressesPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(app)/(profile)/addresses");
  }, []);

  const handleLogoutPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    logout();
  }, [logout]);

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Header */}
      <View className="pt-14 pb-4 px-6 bg-[#121820] border-b border-white/5">
        <Text className="text-white font-black text-lg">My Profile</Text>
        <Text className="text-gray-400 text-xs mt-0.5">Manage your preferences</Text>
      </View>

      <ScrollView className="px-6 pt-6 pb-24" showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View className="bg-[#121820] border border-white/5 p-6 rounded-3xl mb-6 items-center">
          <View className="w-20 h-20 rounded-full bg-[#1f2833] border-2 border-[#ff5a36] justify-center items-center overflow-hidden mb-4">
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} className="w-full h-full" resizeMode="cover" />
            ) : (
              <Ionicons name="person" size={40} color="#ff5a36" />
            )}
          </View>

          <Text className="text-white text-xl font-bold mb-1">{user?.name || "Jonathan Doe"}</Text>
          <Text className="text-gray-400 text-xs font-semibold mb-2">{user?.email || "jonathan.doe@example.com"}</Text>
          <Text className="text-gray-500 text-xs font-semibold">{user?.phone || "+1 555-0199"}</Text>
        </View>

        {/* Dynamic Credit Metrics Box */}
        <View className="flex-row mb-6 space-x-4 justify-between">
          {/* Wallet credit link drawer */}
          <Pressable
            onPress={handleWalletPress}
            className="flex-1 bg-[#121820] border border-white/5 p-5 rounded-3xl mr-3 items-center"
            style={({ pressed }) => ({
              transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
            })}
          >
            <Ionicons name="wallet" size={24} color="#ff5a36" className="mb-2" />
            <Text className="text-[#ff5a36] font-black text-lg">${(user?.wallet?.balance || 0).toFixed(2)}</Text>
            <Text className="text-gray-400 text-[10px] uppercase font-bold mt-1">Wallet Credits</Text>
          </Pressable>

          {/* Loyalty points card */}
          <View className="flex-1 bg-[#121820] border border-white/5 p-5 rounded-3xl items-center">
            <Ionicons name="gift" size={24} color="#ff8e26" className="mb-2" />
            <Text className="text-[#ff8e26] font-black text-lg">{user?.loyaltyPoints || 350}</Text>
            <Text className="text-gray-400 text-[10px] uppercase font-bold mt-1">Loyalty Points</Text>
          </View>
        </View>

        {/* Operation Link Cards */}
        <View className="bg-[#121820] border border-white/5 rounded-3xl p-5 mb-6 space-y-4">
          <Text className="text-white font-black text-sm mb-2">Account Specifications</Text>

          {/* Addresses manager link */}
          <Pressable 
            onPress={handleAddressesPress}
            className="flex-row items-center justify-between py-2 border-b border-white/5 pb-4 mt-1 mb-1"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-xl bg-orange-500/10 justify-center items-center mr-3">
                <Ionicons name="map-outline" size={16} color="#ff5a36" />
              </View>
              <Text className="text-gray-300 font-bold text-sm">Saved Addresses Book</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#4f5d7e" />
          </Pressable>

          {/* Wallet topup manager link */}
          <Pressable 
            onPress={handleWalletPress}
            className="flex-row items-center justify-between py-2 border-b border-white/5 pb-4 mt-1 mb-1"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-xl bg-orange-500/10 justify-center items-center mr-3">
                <Ionicons name="card-outline" size={16} color="#ff8e26" />
              </View>
              <Text className="text-gray-300 font-bold text-sm">Wallet Recharge Console</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#4f5d7e" />
          </Pressable>

          {/* Customer support help desk */}
          <Pressable 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Alert.alert("Help Center", "Connecting with our real-time 24/7 support experts on Telegram...");
            }}
            className="flex-row items-center justify-between py-2 mt-1 mb-1"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-xl bg-green-500/10 justify-center items-center mr-3">
                <Ionicons name="chatbubbles-outline" size={16} color="#10b981" />
              </View>
              <Text className="text-gray-300 font-bold text-sm">24/7 Help Support Desk</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#4f5d7e" />
          </Pressable>
        </View>

        {/* Sign Out Button */}
        <Pressable
          onPress={handleLogoutPress}
          className="bg-red-500/10 border border-red-500/20 py-4.5 rounded-2xl flex-row justify-center items-center mb-24"
          style={({ pressed }) => ({
            opacity: pressed ? 0.95 : 1,
            transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
          })}
        >
          <Ionicons name="log-out-outline" size={18} color="#ef4444" className="mr-2" />
          <Text className="text-red-500 font-black text-sm uppercase tracking-wider">Log out session</Text>
        </Pressable>

      </ScrollView>
    </View>
  );
}

import { Alert } from "react-native";
