import React, { useEffect, useState, useCallback } from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Order } from "@instant_foodiev1/shared";
import AnimatedButton from "../common/AnimatedButton";

type OrderAlertModalProps = {
  order: Order | null;
  visible: boolean;
  onAccept: (order: Order) => void;
  onDecline: () => void;
};

export default function OrderAlertModal({
  order,
  visible,
  onAccept,
  onDecline
}: OrderAlertModalProps) {
  const [timeLeft, setTimeLeft] = useState(20);

  // Trigger notification beep/vibe when alarm pops up
  useEffect(() => {
    if (visible && order) {
      setTimeLeft(20);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      
      const vibeInterval = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, 2000);

      return () => clearInterval(vibeInterval);
    }
  }, [visible, order]);

  // Countdown timer to automatically decline if ignored
  useEffect(() => {
    if (!visible) return;
    if (timeLeft <= 0) {
      onDecline();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, visible, onDecline]);

  if (!order) return null;

  // Calculate estimated distance and payout
  const distance = "3.2 km";
  const driverPayout = (Number(order.deliveryFee) + 2.00).toFixed(2); // delivery fee + simulated tips

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View className="flex-1 bg-black/85 justify-center items-center px-6">
        
        {/* Glowing border card container */}
        <View className="w-full max-w-[350px] bg-[#121820] rounded-3xl p-6 border border-orange-500/30 shadow-2xl relative overflow-hidden">
          
          {/* Ambient header glow bar */}
          <View className="absolute top-0 inset-x-0 h-1.5 bg-[#ff5a36] animate-pulse" />

          {/* Alarm Ringing Icon */}
          <View className="items-center my-4">
            <View className="w-16 h-16 rounded-full bg-orange-500/10 justify-center items-center mb-3">
              <Ionicons name="notifications-sharp" size={32} color="#ff5a36" />
            </View>
            <Text className="text-orange-500 font-extrabold text-xs uppercase tracking-widest mb-1">
              NEW DELIVERY TRIP OFFER
            </Text>
            <Text className="text-white text-2xl font-black">
              ${driverPayout} Est. Pay
            </Text>
          </View>

          {/* Logistics Summary */}
          <View className="bg-white/5 rounded-2xl p-4 mb-5 border border-white/5 space-y-3">
            <View className="flex-row items-start">
              <Ionicons name="restaurant" size={16} color="#ff8e26" className="mr-3 mt-0.5" />
              <View className="flex-1 pl-2">
                <Text className="text-gray-400 text-[10px] font-bold uppercase">PICKUP</Text>
                <Text className="text-white text-sm font-semibold mt-0.5" numberOfLines={1}>
                  {order.restaurantName}
                </Text>
              </View>
            </View>

            <View className="flex-row items-start mt-3">
              <Ionicons name="location" size={16} color="#ff5a36" className="mr-3 mt-0.5" />
              <View className="flex-1 pl-2">
                <Text className="text-gray-400 text-[10px] font-bold uppercase">DELIVERY ADDRESS</Text>
                <Text className="text-white text-sm font-semibold mt-0.5" numberOfLines={1}>
                  {order.deliveryAddress.address}
                </Text>
              </View>
            </View>

            <View className="flex-row justify-between items-center mt-3 pt-3 border-t border-white/5">
              <View className="flex-row items-center">
                <Ionicons name="navigate-outline" size={14} color="#8f9cae" className="mr-1" />
                <Text className="text-gray-300 text-xs font-semibold pl-1">{distance} away</Text>
              </View>

              <View className="flex-row items-center">
                <Ionicons name="receipt-outline" size={14} color="#8f9cae" className="mr-1" />
                <Text className="text-gray-300 text-xs font-semibold pl-1">{order.items.length} items</Text>
              </View>
            </View>
          </View>

          {/* Timer and Actions */}
          <View className="items-center mb-6">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={14} color="#aaa" />
              <Text className="text-gray-400 text-xs pl-1">Accepting offer within </Text>
              <Text className="text-orange-500 font-extrabold text-xs">{timeLeft} seconds</Text>
            </View>
          </View>

          {/* Action Row */}
          <View className="flex-row justify-between">
            <Pressable
              onPress={onDecline}
              className="py-4 px-6 rounded-2xl bg-white/5 border border-white/5 w-[32%] justify-center items-center"
              style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
            >
              <Text className="text-gray-400 font-bold text-base">Pass</Text>
            </Pressable>

            <AnimatedButton
              title="Accept Offer"
              onPress={() => onAccept(order)}
              className="w-[64%] py-4 rounded-2xl"
            />
          </View>

        </View>

      </View>
    </Modal>
  );
}
