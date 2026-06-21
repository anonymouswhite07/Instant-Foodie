import React, { useEffect, useState, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import { getOrderDetail } from "@/services/order.service";
import { useSocket } from "@/contexts/socket-context";
import { Order } from "@instant_foodiev1/shared";
import LiveMap from "@/components/order/LiveMap";

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { joinOrderRoom, leaveOrderRoom, simulateStatusUpdates } = useSocket();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Quick helper to fetch newest values from REST or socket simulation callbacks
  const loadOrderData = useCallback(async () => {
    if (!id) return;
    try {
      const data = await getOrderDetail(id);
      setOrder(data);
    } catch (e) {
      console.error("Failed to load tracking data", e);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrderData();
  }, [loadOrderData]);

  // Join order real-time socket room
  useEffect(() => {
    if (!id) return;
    joinOrderRoom(id);

    // Actively dispatch simulations if connection is offline so demo maps still move!
    const stopSimulation = simulateStatusUpdates(id, (updatedPayload) => {
      setOrder((prevOrder) => {
        if (!prevOrder) return null;
        return {
          ...prevOrder,
          status: updatedPayload.status,
          statusTimeline: updatedPayload.statusTimeline,
          riderId: updatedPayload.riderId || prevOrder.riderId,
          riderName: updatedPayload.riderName || prevOrder.riderName
        };
      });
    });

    return () => {
      leaveOrderRoom(id);
      stopSimulation();
    };
  }, [id, joinOrderRoom, leaveOrderRoom, simulateStatusUpdates]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleCallRider = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (order && order.riderName) {
      Alert.alert("Simulate Phone Call", `Dialing delivery courier ${order.riderName} at +1 555-0182...`);
    } else {
      Alert.alert("Connecting Courier", "Delivery courier is preparing vehicle and will connect soon.");
    }
  }, [order]);

  if (isLoading || !order) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

  const isRiderAssigned = !!order.riderName;

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Header */}
      <View className="pt-14 pb-4 px-6 bg-[#121820] border-b border-white/5 flex-row items-center">
        <Pressable 
          onPress={handleBack}
          className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center mr-4"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
        </Pressable>
        
        <View>
          <Text className="text-white font-black text-lg">Order Dispatch</Text>
          <Text className="text-gray-400 text-xs mt-0.5">Steaming hot delivery in transit</Text>
        </View>
      </View>

      <ScrollView className="px-6 pt-5 pb-24" showsVerticalScrollIndicator={false}>
        
        {/* Interactive Custom Live Simulation Map canvas */}
        <LiveMap status={order.status} />

        {/* Courier profile card details */}
        <View className="bg-[#121820] border border-white/5 p-6 rounded-3xl mb-6">
          <Text className="text-white font-black text-sm mb-4">Delivery Agent Profile</Text>

          {isRiderAssigned ? (
            <View>
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center">
                  <View className="w-11 h-11 rounded-full bg-[#1f2833] border border-white/10 items-center justify-center mr-3 overflow-hidden">
                    <Ionicons name="person" size={22} color="#ff5a36" />
                  </View>
                  <View>
                    <Text className="text-white font-bold text-sm">{order.riderName || "Alex Rivera"}</Text>
                    <Text className="text-gray-400 text-[10px] uppercase font-bold mt-0.5">
                      Electric bike • E-BIKE-202X
                    </Text>
                  </View>
                </View>

                {/* Call Courier shortcut trigger */}
                <Pressable
                  onPress={handleCallRider}
                  className="bg-[#10b981]/25 hover:bg-[#10b981]/40 w-10 h-10 rounded-2xl justify-center items-center border border-[#10b981]/25"
                  style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                >
                  <Ionicons name="call" size={16} color="#10b981" />
                </Pressable>
              </View>

              <View className="bg-[#1f2833] p-4 rounded-2xl border border-white/5 flex-row items-start">
                <Ionicons name="shield-checkmark" size={16} color="#ff5a36" className="mr-2 mt-0.5" />
                <Text className="text-gray-300 text-xs leading-5 flex-1">
                  Our delivery courier is thoroughly certified, operates using heat-sealed chambers, and delivers completely contact-free.
                </Text>
              </View>
            </View>
          ) : (
            // Search rider state
            <View className="items-center py-6 justify-center">
              <ActivityIndicator color="#ff5a36" size="small" className="mb-3 animate-spin" />
              <Text className="text-white font-bold text-sm text-center mb-1">Assigning delivery agent</Text>
              <Text className="text-gray-400 text-xs text-center px-4 leading-4">
                We are securing the nearest available courier matching your location coords. Thank you for your patience!
              </Text>
            </View>
          )}
        </View>

        {/* Store Info Card */}
        <View className="bg-[#121820] border border-white/5 p-6 rounded-3xl mb-12 flex-row items-center">
          <Ionicons name="restaurant-outline" size={24} color="#ff5a36" className="mr-4" />
          <View className="flex-1">
            <Text className="text-gray-400 text-[9px] font-black uppercase tracking-wider mb-0.5">PREPARED BY</Text>
            <Text className="text-white font-bold text-sm">{order.restaurantName || "Partner Diner"}</Text>
          </View>
          
          <Pressable 
            onPress={() => router.push(`/(app)/(orders)/${order._id}`)}
            className="bg-white/5 px-3.5 py-2 rounded-xl border border-white/5"
          >
            <Text className="text-white font-extrabold text-xs">Receipt</Text>
          </Pressable>
        </View>

      </ScrollView>
    </View>
  );
}
