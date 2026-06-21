import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from "react-native";
import { listOrders } from "@/services/order.service";
import { Order } from "@instant_foodiev1/shared";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

export default function OrdersListScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "past">("active");

  const fetchOrdersData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const data = await listOrders();
      setOrders(data);
    } catch (e) {
      console.error("Failed to load customer orders history", e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrdersData();
  }, [fetchOrdersData]);

  const handleRefresh = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRefreshing(true);
    fetchOrdersData(true);
  }, [fetchOrdersData]);

  const handleTrackOrder = useCallback((orderId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/(app)/(orders)/tracking/${orderId}`);
  }, []);

  const handleViewReceipt = useCallback((orderId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/(app)/(orders)/${orderId}`);
  }, []);

  // Filter orders based on tabs
  const activeOrdersList = useMemo(() => {
    return orders.filter(
      o => o.status !== "delivered" && o.status !== "cancelled"
    );
  }, [orders]);

  const pastOrdersList = useMemo(() => {
    return orders.filter(
      o => o.status === "delivered" || o.status === "cancelled"
    );
  }, [orders]);

  const renderedList = activeTab === "active" ? activeOrdersList : pastOrdersList;

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Header */}
      <View className="pt-14 pb-4 px-6 bg-[#121820] border-b border-white/5">
        <Text className="text-white font-black text-lg">My Orders</Text>
        <Text className="text-gray-400 text-xs mt-0.5">Track your gourmet cravings</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row border-b border-white/5 bg-[#121820] px-6">
        <Pressable 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab("active");
          }}
          className={`flex-1 py-4 items-center ${activeTab === "active" ? "border-b-2 border-[#ff5a36]" : ""}`}
        >
          <Text className={`font-bold text-sm ${activeTab === "active" ? "text-[#ff5a36]" : "text-gray-400"}`}>
            Active Orders ({activeOrdersList.length})
          </Text>
        </Pressable>

        <Pressable 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab("past");
          }}
          className={`flex-1 py-4 items-center ${activeTab === "past" ? "border-b-2 border-[#ff5a36]" : ""}`}
        >
          <Text className={`font-bold text-sm ${activeTab === "past" ? "text-[#ff5a36]" : "text-gray-400"}`}>
            Order History ({pastOrdersList.length})
          </Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#ff5a36" size="large" />
        </View>
      ) : (
        <ScrollView
          className="px-6 pt-5"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={isRefreshing} 
              onRefresh={handleRefresh} 
              tintColor="#ff5a36" 
            />
          }
        >
          {renderedList.length > 0 ? (
            renderedList.map((order) => {
              const dateStr = new Date(order.createdAt).toLocaleDateString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              });

              const itemsCount = order.items.reduce((acc, current) => acc + current.qty, 0);

              return (
                <Pressable
                  key={order._id}
                  onPress={() => handleViewReceipt(order._id)}
                  className="bg-[#121820] border border-white/5 rounded-3xl p-5 mb-4"
                  style={({ pressed }) => ({
                    transform: pressed ? [{ scale: 0.99 }] : [{ scale: 1 }]
                  })}
                >
                  <View className="flex-row justify-between items-center mb-3">
                    <View className="flex-row items-center">
                      <Ionicons name="restaurant-outline" size={16} color="#ff5a36" className="mr-2" />
                      <Text className="text-white font-bold text-sm" numberOfLines={1}>
                        {order.restaurantName || "Partner Diner"}
                      </Text>
                    </View>
                    
                    {/* Status Badge */}
                    <View className={`px-2.5 py-1 rounded-lg ${
                      order.status === "delivered" ? "bg-green-500/10" 
                      : order.status === "cancelled" ? "bg-red-500/10"
                      : "bg-orange-500/10"
                    }`}>
                      <Text className={`text-[10px] font-black uppercase ${
                        order.status === "delivered" ? "text-green-500"
                        : order.status === "cancelled" ? "text-red-500"
                        : "text-[#ff8e26]"
                      }`}>
                        {order.status}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-gray-400 text-xs mb-3 font-semibold">Ordered: {dateStr}</Text>
                  
                  <View className="flex-row justify-between items-center pt-3 border-t border-white/5 mt-1">
                    <View>
                      <Text className="text-gray-400 text-[10px] font-bold">ITEMS SUMMARY</Text>
                      <Text className="text-gray-300 font-semibold text-xs mt-0.5">
                        {itemsCount} {itemsCount === 1 ? "item" : "items"} • ${(order.total || 0).toFixed(2)}
                      </Text>
                    </View>

                    {/* Operational CTA */}
                    {order.status !== "delivered" && order.status !== "cancelled" ? (
                      <Pressable
                        onPress={() => handleTrackOrder(order._id)}
                        className="bg-[#ff5a36] hover:bg-[#ff8e26] px-4 py-2 rounded-xl flex-row items-center border border-white/10"
                      >
                        <Ionicons name="map" size={12} color="white" className="mr-1" />
                        <Text className="text-white font-black text-xs pl-1">Live Track</Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => handleViewReceipt(order._id)}
                        className="bg-white/5 px-4 py-2 rounded-xl border border-white/5"
                      >
                        <Text className="text-white font-extrabold text-xs">Receipt</Text>
                      </Pressable>
                    )}
                  </View>
                </Pressable>
              );
            })
          ) : (
            <View className="items-center py-20 justify-center">
              <Ionicons name="receipt-outline" size={64} color="#4f5d7e" className="mb-4" />
              <Text className="text-white font-extrabold text-base mb-2">No orders to display</Text>
              <Text className="text-gray-400 text-sm text-center px-8">
                {activeTab === "active" 
                  ? "You have no active food deliveries running right now." 
                  : "Your history is clean. Let's add something delicious!"}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
