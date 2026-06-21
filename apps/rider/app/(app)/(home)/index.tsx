import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Pressable, Switch } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "@/contexts/location-context";
import { useSocket } from "@/contexts/socket-context";
import { getAvailableOrders, claimOrder } from "@/services/order.service";
import { Order } from "@instant_foodiev1/shared";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import OrderAlertModal from "@/components/dashboard/OrderAlertModal";
import ActiveMap from "@/components/active/ActiveMap";

export default function HomeDashboardScreen() {
  const { rider, toggleAvailability } = useAuth();
  const { currentLocation, activeRouteState, startDrivingSimulation } = useLocation();
  const router = useRouter();

  const [activeAlert, setActiveAlert] = useState<Order | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoadingOffers, setIsLoadingOffers] = useState(false);

  // Background polling for incoming dispatch orders when Rider is ONLINE
  useEffect(() => {
    if (!rider || !rider.isAvailable) {
      setActiveAlert(null);
      setModalVisible(false);
      return;
    }

    let isMounted = true;

    async function checkForIncomingJobs() {
      if (activeRouteState !== "none") return; // Already on an active trip
      
      try {
        const offers = await getAvailableOrders();
        if (offers && offers.length > 0 && isMounted) {
          // Select the first available offer as the alert popup
          setActiveAlert(offers[0]);
          setModalVisible(true);
        }
      } catch (err) {
        console.warn("Sandbox alert fetch fallback active.", err);
      }
    }

    // Check immediately on going Online, then poll
    checkForIncomingJobs();
    const interval = setInterval(checkForIncomingJobs, 12000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [rider?.isAvailable, activeRouteState]);

  const handleStatusToggle = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      await toggleAvailability();
    } catch (e) {
      console.error("Failed to toggle driver availability status", e);
    }
  }, [toggleAvailability]);

  const handleDeclineOffer = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setModalVisible(false);
    setActiveAlert(null);
  }, []);

  const handleAcceptOffer = useCallback(async (order: Order) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setModalVisible(false);
    
    try {
      // 1. Claim the order from restaurant lists
      const claimed = await claimOrder(order._id);
      
      // 2. Start map coordinates simulator towards restaurant and dropoff
      // Predefined default restaurant and dropoff lat/lng
      const restLat = 34.0535;
      const restLng = -118.2445;
      const custLat = order.deliveryAddress.lat || 34.0522;
      const custLng = order.deliveryAddress.lng || -118.2437;

      startDrivingSimulation(claimed._id, restLat, restLng, custLat, custLng);

      // 3. Redirect driver straight to the Active Trip page
      router.push("/(app)/(active)");
    } catch (e) {
      console.error("Error accepting delivery offer:", e);
    }
  }, [startDrivingSimulation, router]);

  if (!rider) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0b0c10] pt-12">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        
        {/* Top Header Card */}
        <View className="px-6 py-4 flex-row justify-between items-center border-b border-white/5 bg-[#121820] mb-6">
          <View className="flex-row items-center">
            <View className="w-12 h-12 rounded-full border border-[#ff5a36]/40 overflow-hidden mr-3">
              <Ionicons name="person" size={28} color="#aaa" className="text-center mt-2" />
            </View>
            <View>
              <Text className="text-gray-400 text-xs font-bold">WELCOME BACK</Text>
              <Text className="text-white text-base font-black">{rider.name}</Text>
            </View>
          </View>

          {/* Vehicle Indicator Badge */}
          <View className="bg-orange-500/10 rounded-2xl px-3.5 py-1 border border-orange-500/15 flex-row items-center">
            <Ionicons name="bicycle" size={14} color="#ff5a36" />
            <Text className="text-[#ff5a36] font-black text-xs uppercase pl-1.5">{rider.vehicleType}</Text>
          </View>
        </View>

        {/* Online Status Toggle console */}
        <View className="mx-6 p-6 rounded-3xl bg-[#121820] border border-white/5 flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-white text-lg font-black">
              {rider.isAvailable ? "🟢 Online & Active" : "🔴 Currently Offline"}
            </Text>
            <Text className="text-gray-400 text-xs mt-1">
              {rider.isAvailable ? "Waiting for nearby kitchen orders..." : "Go Online to receive trip gig requests"}
            </Text>
          </View>

          <Switch
            value={rider.isAvailable}
            onValueChange={handleStatusToggle}
            trackColor={{ false: "#1f2833", true: "#ff5a36" }}
            thumbColor={rider.isAvailable ? "#white" : "#666"}
          />
        </View>

        {/* Active Radar Map panel */}
        <View className="mx-6">
          <ActiveMap 
            activeRouteState={activeRouteState} 
            restaurantName={activeAlert?.restaurantName || "Diner Store"} 
          />
        </View>

        {/* Dashboard Performance Metrics Grid */}
        <View className="mx-6 space-y-4">
          <Text className="text-white font-extrabold text-base mb-3">Today's Dispatch Metrics</Text>
          
          <View className="flex-row justify-between">
            {/* Earnings card */}
            <View className="w-[48%] bg-[#121820] border border-white/5 rounded-2xl p-4">
              <View className="w-8 h-8 rounded-xl bg-green-500/10 justify-center items-center mb-3">
                <Ionicons name="cash" size={16} color="#10b981" />
              </View>
              <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider">EARNINGS TODAY</Text>
              <Text className="text-white text-lg font-black mt-1">
                ${rider.earnings.today.toFixed(2)}
              </Text>
            </View>

            {/* Completed trips card */}
            <View className="w-[48%] bg-[#121820] border border-white/5 rounded-2xl p-4">
              <View className="w-8 h-8 rounded-xl bg-orange-500/10 justify-center items-center mb-3">
                <Ionicons name="navigate" size={16} color="#ff5a36" />
              </View>
              <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider">COMPLETED TRIPS</Text>
              <Text className="text-white text-lg font-black mt-1">
                {rider.withdrawalRequests.length + 3} deliveries
              </Text>
            </View>
          </View>

          <View className="flex-row justify-between mt-4">
            {/* Performance rating card */}
            <View className="w-[48%] bg-[#121820] border border-white/5 rounded-2xl p-4">
              <View className="w-8 h-8 rounded-xl bg-yellow-500/10 justify-center items-center mb-3">
                <Ionicons name="star" size={16} color="#fbbf24" />
              </View>
              <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider">AVERAGE RATING</Text>
              <Text className="text-white text-lg font-black mt-1">
                ⭐ {rider.rating.toFixed(1)} ({rider.totalRatings || 12} reviews)
              </Text>
            </View>

            {/* Performance rating card */}
            <View className="w-[48%] bg-[#121820] border border-white/5 rounded-2xl p-4">
              <View className="w-8 h-8 rounded-xl bg-blue-500/10 justify-center items-center mb-3">
                <Ionicons name="ribbon" size={16} color="#3b82f6" />
              </View>
              <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider">ACCEPTANCE RATE</Text>
              <Text className="text-white text-lg font-black mt-1">
                📈 98.4%
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Floating incoming alert offer modal */}
      <OrderAlertModal
        order={activeAlert}
        visible={modalVisible}
        onAccept={handleAcceptOffer}
        onDecline={handleDeclineOffer}
      />
    </View>
  );
}
