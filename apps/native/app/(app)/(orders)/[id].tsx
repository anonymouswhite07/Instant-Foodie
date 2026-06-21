import React, { useEffect, useState, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Alert, TextInput, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import { getOrderDetail, rateOrder } from "@/services/order.service";
import { Order } from "@instant_foodiev1/shared";
import OrderStatusStepper from "@/components/order/OrderStatusStepper";
import Rating from "@/components/common/Rating";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Rating States
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  useEffect(() => {
    async function loadOrder() {
      if (!id) return;
      try {
        const data = await getOrderDetail(id);
        setOrder(data);
      } catch (e) {
        console.error("Failed to load order receipt detail", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadOrder();
  }, [id]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleSubmitRating = useCallback(async () => {
    if (!id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSubmittingRating(true);
    
    try {
      const res = await rateOrder(id, stars, comment);
      if (res.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Feedback Logged", "Thank you for supporting our culinary partners!");
        // Refresh details
        const refreshed = await getOrderDetail(id);
        setOrder(refreshed);
      }
    } catch (e) {
      Alert.alert("Rating Error", "Failed to submit review feedback.");
    } finally {
      setIsSubmittingRating(false);
    }
  }, [id, stars, comment]);

  if (isLoading || !order) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

  const dateStr = new Date(order.createdAt).toLocaleDateString([], {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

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
          <Text className="text-white font-black text-lg">Order Receipt</Text>
          <Text className="text-gray-400 text-xs mt-0.5">ID: #{order._id.substring(order._id.length - 8).toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView className="px-6 pt-5 pb-24" showsVerticalScrollIndicator={false}>
        
        {/* Restaurant Header summary */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-6 flex-row items-center">
          <View className="w-12 h-12 rounded-2xl bg-[#1f2833] justify-center items-center mr-4 overflow-hidden border border-white/10">
            <Ionicons name="restaurant" size={20} color="#ff5a36" />
          </View>
          
          <View className="flex-1">
            <Text className="text-white font-bold text-base mb-0.5">{order.restaurantName || "Partner Diner"}</Text>
            <Text className="text-gray-400 text-xs font-semibold">Ordered: {dateStr}</Text>
          </View>
        </View>

        {/* Milestone Timeline node logs */}
        <OrderStatusStepper status={order.status} timeline={order.statusTimeline} />

        {/* Order Items receipt lists */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-6">
          <Text className="text-white font-black text-sm mb-4">Dish Specifications</Text>
          
          {order.items.map((item, idx) => {
            const sumExtras = item.addOns ? item.addOns.reduce((sum, current) => sum + current.price, 0) : 0;
            const singleTotal = (item.price + sumExtras) * item.qty;
            return (
              <View key={idx} className="flex-row justify-between items-start py-3 border-b border-white/5 last:border-b-0">
                <View className="flex-1 pr-4">
                  <View className="flex-row items-center mb-1">
                    <Text className="text-white font-bold text-sm">{item.name}</Text>
                    <Text className="text-[#ff5a36] font-black text-xs ml-3">x{item.qty}</Text>
                  </View>

                  {item.addOns && item.addOns.length > 0 && (
                    <Text className="text-gray-400 text-[10px] leading-4" numberOfLines={1}>
                      {item.addOns.map(a => `+ ${a.name}`).join(", ")}
                    </Text>
                  )}
                </View>

                <Text className="text-gray-300 font-extrabold text-sm">${singleTotal.toFixed(2)}</Text>
              </View>
            );
          })}

          {/* Pricing Ledger summary */}
          <View className="pt-4 space-y-3">
            <View className="flex-row justify-between items-center mt-2">
              <Text className="text-gray-400 text-xs font-semibold">Subtotal</Text>
              <Text className="text-white text-xs font-semibold">${(order.subtotal || 0).toFixed(2)}</Text>
            </View>

            {(order.discount || 0) > 0 && (
              <View className="flex-row justify-between items-center mt-2">
                <Text className="text-green-400 text-xs font-semibold">Promo Discount</Text>
                <Text className="text-green-400 text-xs font-semibold">-${(order.discount || 0).toFixed(2)}</Text>
              </View>
            )}

            <View className="flex-row justify-between items-center mt-2 pb-3 border-b border-white/5">
              <Text className="text-gray-400 text-xs font-semibold">Delivery Fee</Text>
              <Text className="text-white text-xs font-semibold">${(order.deliveryFee || 0).toFixed(2)}</Text>
            </View>

            <View className="flex-row justify-between items-center pt-2">
              <Text className="text-white font-extrabold text-sm">Grand Total</Text>
              <Text className="text-[#ff5a36] font-black text-base">${(order.total || 0).toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Interactive feedback / rating box (Only visible for Completed deliveries) */}
        {order.status === "delivered" && (
          <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-24">
            <Text className="text-white font-black text-sm mb-3">Review & Rating</Text>
            
            {order.userRating !== undefined ? (
              // Rating already submitted logs
              <View className="mt-1">
                <View className="flex-row items-center mb-3">
                  <Rating rating={order.userRating} size={18} />
                  <Text className="text-gray-400 text-xs font-semibold ml-3">Feedback Logged</Text>
                </View>
              </View>
            ) : (
              // Input form
              <View className="space-y-4">
                <Text className="text-gray-400 text-xs mt-1 mb-3">How was your culinary experience?</Text>
                
                <Rating rating={stars} onRatingChange={setStars} size={28} style={{ marginBottom: 16 }} />

                <TextInput
                  placeholder="Share details of your delicious experience here..."
                  placeholderTextColor="#5f6d7e"
                  value={comment}
                  onChangeText={setComment}
                  multiline
                  numberOfLines={3}
                  className="w-full border border-white/10 bg-[#1f2833] rounded-2xl p-4 text-white text-sm leading-5 h-20 mb-4"
                />

                <Pressable
                  disabled={isSubmittingRating}
                  onPress={handleSubmitRating}
                  className="w-full py-3 bg-[#ff5a36] hover:bg-[#ff8e26] rounded-xl flex-row justify-center items-center shadow"
                  style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
                >
                  {isSubmittingRating && <ActivityIndicator color="white" size="small" className="mr-2" />}
                  <Text className="text-white font-black text-xs uppercase tracking-wider">Log Review Feedback</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

      </ScrollView>
    </View>
  );
}
