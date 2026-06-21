import React, { useCallback } from "react";
import { View, Text, ScrollView, Pressable, Image } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AnimatedButton from "@/components/common/AnimatedButton";

export default function ProfileScreen() {
  const { rider, logout } = useAuth();

  const handleLogout = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    logout();
  }, [logout]);

  if (!rider) return null;

  return (
    <View className="flex-1 bg-[#0b0c10] pt-12">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        
        {/* Header Title */}
        <View className="px-6 py-4 border-b border-white/5 bg-[#121820] flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-orange-500 font-extrabold text-[10px] uppercase tracking-widest">DRIVER CONSOLE</Text>
            <Text className="text-white text-base font-black">Account Center</Text>
          </View>
        </View>

        {/* Profile Card */}
        <View className="mx-6 p-6 rounded-3xl bg-[#121820] border border-white/5 items-center mb-6">
          <View className="w-20 h-20 rounded-full border-2 border-[#ff5a36] overflow-hidden mb-3">
            <Image 
              source={{ uri: rider.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" }} 
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>

          <Text className="text-white text-xl font-black">{rider.name}</Text>
          <Text className="text-gray-400 text-xs mt-1">{rider.phone}</Text>

          {/* Rating */}
          <View className="flex-row items-center mt-3 bg-white/5 border border-white/5 rounded-full px-3 py-1">
            <Ionicons name="star" size={12} color="#fbbf24" />
            <Text className="text-white font-extrabold text-xs pl-1.5">
              {rider.rating.toFixed(1)} ({rider.totalRatings || 42} trips)
            </Text>
          </View>
        </View>

        {/* Vehicle Details */}
        <View className="mx-6 bg-[#121820] border border-white/5 rounded-3xl p-6 mb-6">
          <Text className="text-white font-extrabold text-sm mb-4">Vehicle Specifications</Text>

          <View className="space-y-4">
            {/* Vehicle Category */}
            <View className="flex-row justify-between items-center py-2.5 border-b border-white/5">
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">Category</Text>
              <View className="flex-row items-center">
                <Ionicons name="bicycle" size={14} color="#ff5a36" />
                <Text className="text-white font-bold text-sm capitalize pl-1.5">{rider.vehicleType}</Text>
              </View>
            </View>

            {/* License Plate */}
            <View className="flex-row justify-between items-center py-2.5 border-b border-white/5 mt-2">
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">Plate Number</Text>
              <Text className="text-white font-black text-sm uppercase">{rider.vehicleNumber}</Text>
            </View>

            {/* Driver License */}
            <View className="flex-row justify-between items-center py-2.5 mt-2">
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">License ID</Text>
              <Text className="text-white font-black text-sm uppercase">{rider.licenseNumber}</Text>
            </View>
          </View>
        </View>

        {/* Documents Status */}
        <View className="mx-6 bg-[#121820] border border-white/5 rounded-3xl p-6 mb-6">
          <Text className="text-white font-extrabold text-sm mb-4">Verification Documents</Text>

          <View className="space-y-3">
            {/* Driver's License */}
            <View className="flex-row justify-between items-center py-2 border-b border-white/5">
              <View className="flex-row items-center">
                <Ionicons name="card" size={16} color="#aaa" />
                <Text className="text-gray-300 font-semibold text-sm pl-2">Driver License ID</Text>
              </View>
              <View className="bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">
                <Text className="text-green-400 font-bold text-[10px]">VERIFIED</Text>
              </View>
            </View>

            {/* Insurance Policy */}
            <View className="flex-row justify-between items-center py-2 mt-2">
              <View className="flex-row items-center">
                <Ionicons name="shield-checkmark" size={16} color="#aaa" />
                <Text className="text-gray-300 font-semibold text-sm pl-2">Vehicle Insurance</Text>
              </View>
              <View className="bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">
                <Text className="text-green-400 font-bold text-[10px]">VERIFIED</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Cell */}
        <View className="mx-6">
          <AnimatedButton
            title="Log Out Account"
            variant="danger"
            onPress={handleLogout}
            className="py-4 rounded-2xl"
          />
        </View>

      </ScrollView>
    </View>
  );
}
