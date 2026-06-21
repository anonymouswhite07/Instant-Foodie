import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Pressable, Linking } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "@/contexts/location-context";
import { useSocket } from "@/contexts/socket-context";
import { getActiveOrders, updateOrderStatus } from "@/services/order.service";
import { Order } from "@instant_foodiev1/shared";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import ActiveMap from "@/components/active/ActiveMap";

export default function ActiveTripScreen() {
  const { rider, refreshProfile } = useAuth();
  const { activeRouteState, currentLocation, pickupDrivingSimulation, cancelDrivingSimulation, forceArrivedRestaurant, forceArrivedCustomer } = useLocation();
  const { emitLocationUpdate } = useSocket();
  const router = useRouter();

  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadActiveJob = useCallback(async () => {
    if (!rider) {
      setIsLoading(false);
      return;
    }
    try {
      const activeJobs = await getActiveOrders();
      if (activeJobs && activeJobs.length > 0) {
        setActiveOrder(activeJobs[0]);
      } else {
        setActiveOrder(null);
      }
    } catch (e) {
      console.warn("Failed to load active dispatch jobs", e);
    } finally {
      setIsLoading(false);
    }
  }, [rider]);

  // Sync active job and push socket coordinates when location coordinate updates
  useEffect(() => {
    loadActiveJob();
  }, [loadActiveJob, activeRouteState]);

  useEffect(() => {
    if (activeOrder && currentLocation && activeRouteState !== "none") {
      emitLocationUpdate(activeOrder._id, currentLocation.lat, currentLocation.lng);
    }
  }, [currentLocation, activeOrder, activeRouteState, emitLocationUpdate]);

  // Milestone transition triggers
  const handleArriveRestaurant = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    forceArrivedRestaurant();
  }, [forceArrivedRestaurant]);

  const handleArriveCustomer = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    forceArrivedCustomer();
  }, [forceArrivedCustomer]);

  const handlePickUpOrder = useCallback(async () => {
    if (!activeOrder) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsUpdatingStatus(true);

    try {
      // 1. Advance backend status to picked
      const updated = await updateOrderStatus(activeOrder._id, "picked");
      setActiveOrder(updated);

      // 2. Start moving coordinates from restaurant to customer
      pickupDrivingSimulation();
    } catch (e) {
      console.error("Failed to progress order pickup status:", e);
    } finally {
      setIsUpdatingStatus(false);
    }
  }, [activeOrder, pickupDrivingSimulation]);

  const handleConfirmDelivery = useCallback(async () => {
    if (!activeOrder) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsUpdatingStatus(true);

    try {
      // 1. Advance backend status to delivered
      await updateOrderStatus(activeOrder._id, "delivered");
      
      // 2. Clear simulation states
      cancelDrivingSimulation();
      setActiveOrder(null);

      // 3. Sync earnings credit on account contexts
      await refreshProfile();

      // 4. Redirect home with a pleasant trigger
      router.replace("/(app)/(home)");
    } catch (e) {
      console.error("Failed to confirm final delivery:", e);
    } finally {
      setIsUpdatingStatus(false);
    }
  }, [activeOrder, cancelDrivingSimulation, refreshProfile, router]);

  const handlePhoneCall = useCallback((number: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:${number}`).catch(err => {
      console.warn("Unable to trigger cellular calling app on simulator", err);
    });
  }, []);

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

  // Standby screen when there is no active job
  if (!activeOrder) {
    return (
      <View className="flex-1 bg-[#0b0c10] px-6 justify-center items-center">
        <View className="w-20 h-20 rounded-full bg-white/5 border border-white/5 justify-center items-center mb-6">
          <Ionicons name="map-outline" size={36} color="#4f5d7e" />
        </View>
        <Text className="text-white text-xl font-black text-center mb-2">No Active Dispatch</Text>
        <Text className="text-gray-400 text-sm text-center px-4 leading-6 mb-8">
          Go online on the Console dashboard and wait for incoming kitchen orders to accept.
        </Text>
        
        <Pressable
          onPress={() => router.push("/(app)/(home)")}
          className="py-4 px-8 bg-[#121820] border border-white/5 rounded-2xl flex-row items-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Ionicons name="speedometer-outline" size={18} color="#ff5a36" />
          <Text className="text-white font-bold pl-2">Return to Console</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0b0c10] pt-12">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        
        {/* Header summary info */}
        <View className="px-6 py-4 border-b border-white/5 bg-[#121820] flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-orange-500 font-extrabold text-[10px] uppercase tracking-widest">ACTIVE DELIVERING</Text>
            <Text className="text-white text-base font-black">Order #{activeOrder._id.slice(-6).toUpperCase()}</Text>
          </View>
          
          <View className="bg-orange-500/10 rounded-2xl py-1 px-3 border border-orange-500/15">
            <Text className="text-[#ff5a36] font-black text-xs uppercase capitalize">{activeOrder.status}</Text>
          </View>
        </View>

        {/* Live Tracking map */}
        <View className="mx-6">
          <ActiveMap 
            activeRouteState={activeRouteState}
            restaurantName={activeOrder.restaurantName}
          />
        </View>

        {/* Action button progression bar */}
        <View className="mx-6 mb-6">
          {activeRouteState === "to_restaurant" && (
            <View className="bg-[#121820] border border-white/5 rounded-2xl p-4 items-center">
              <Ionicons name="navigate-circle-outline" size={24} color="#ff5a36" className="mb-2" />
              <Text className="text-gray-300 font-bold text-sm mb-3">Ticking GPS coordinates to Restaurant...</Text>
              <Pressable
                onPress={handleArriveRestaurant}
                className="w-full bg-white/5 border border-white/5 py-3 rounded-xl justify-center items-center"
              >
                <Text className="text-white font-bold text-xs uppercase tracking-wider">Fast-track Arrival</Text>
              </Pressable>
            </View>
          )}

          {activeRouteState === "arrived_restaurant" && (
            <Pressable
              disabled={isUpdatingStatus}
              onPress={handlePickUpOrder}
              className="bg-[#ff5a36] rounded-2xl py-4 flex-row justify-center items-center shadow-lg"
              style={({ pressed }) => ({ opacity: pressed || isUpdatingStatus ? 0.9 : 1 })}
            >
              {isUpdatingStatus ? <ActivityIndicator color="white" size="small" className="mr-2" /> : null}
              <Text className="text-white font-black text-base">Confirm Order Pick Up</Text>
            </Pressable>
          )}

          {activeRouteState === "to_customer" && (
            <View className="bg-[#121820] border border-white/5 rounded-2xl p-4 items-center">
              <Ionicons name="bicycle" size={24} color="#10b981" className="mb-2" />
              <Text className="text-gray-300 font-bold text-sm mb-3">Riding to Customer Address...</Text>
              <Pressable
                onPress={handleArriveCustomer}
                className="w-full bg-white/5 border border-white/5 py-3 rounded-xl justify-center items-center"
              >
                <Text className="text-white font-bold text-xs uppercase tracking-wider">Fast-track Arrival</Text>
              </Pressable>
            </View>
          )}

          {activeRouteState === "arrived_customer" && (
            <Pressable
              disabled={isUpdatingStatus}
              onPress={handleConfirmDelivery}
              className="bg-green-500 rounded-2xl py-4 flex-row justify-center items-center shadow-lg"
              style={({ pressed }) => ({ opacity: pressed || isUpdatingStatus ? 0.9 : 1 })}
            >
              {isUpdatingStatus ? <ActivityIndicator color="white" size="small" className="mr-2" /> : null}
              <Text className="text-white font-black text-base">Slide to Confirm Delivery</Text>
            </Pressable>
          )}
        </View>

        {/* Contact Operators box */}
        <View className="mx-6 bg-[#121820] border border-white/5 rounded-3xl p-6 mb-6 space-y-4">
          <Text className="text-white font-extrabold text-sm mb-2">Trip Contact Directory</Text>
          
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-gray-400 text-[10px] font-bold uppercase">RESTAURANT KITCHEN</Text>
              <Text className="text-white font-black text-sm mt-0.5">{activeOrder.restaurantName}</Text>
            </View>

            <Pressable
              onPress={() => handlePhoneCall("5550111")}
              className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center"
            >
              <Ionicons name="call" size={16} color="#ff8e26" />
            </Pressable>
          </View>

          <View className="flex-row justify-between items-center mt-4 pt-4 border-t border-white/5">
            <View>
              <Text className="text-gray-400 text-[10px] font-bold uppercase">CUSTOMER CLIENT</Text>
              <Text className="text-white font-black text-sm mt-0.5">Diner Account</Text>
            </View>

            <Pressable
              onPress={() => handlePhoneCall("5550222")}
              className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center"
            >
              <Ionicons name="call" size={16} color="#ff5a36" />
            </Pressable>
          </View>
        </View>

        {/* Itemized dish checklist */}
        <View className="mx-6 bg-[#121820] border border-white/5 rounded-3xl p-6">
          <Text className="text-white font-extrabold text-sm mb-4">Dish Checklist</Text>
          
          {activeOrder.items.map((item) => (
            <View key={item.menuItemId} className="flex-row justify-between items-center py-2.5 border-b border-white/5 last:border-b-0">
              <View className="flex-row items-center">
                <View className="bg-white/5 w-6 h-6 rounded-lg justify-center items-center mr-3">
                  <Text className="text-orange-500 font-extrabold text-xs">{item.qty}</Text>
                </View>
                <Text className="text-gray-300 font-semibold text-sm">{item.name}</Text>
              </View>
              <Text className="text-white font-black text-sm">${(item.qty * item.price).toFixed(2)}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}
