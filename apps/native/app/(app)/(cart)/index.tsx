import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { useCart } from "@/contexts/cart-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import CartItem from "@/components/cart/CartItem";

export default function CartScreen() {
  const {
    cartItems,
    restaurantName,
    coupon,
    subtotal,
    deliveryFee,
    discount,
    total,
    updateQuantity,
    removeFromCart,
    applyPromoCoupon,
    removeCoupon
  } = useCart();

  const [promoCode, setPromoCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const handleApplyCoupon = useCallback(async () => {
    if (!promoCode.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsValidating(true);
    const success = await applyPromoCoupon(promoCode);
    setIsValidating(false);
    if (success) {
      setPromoCode("");
    }
  }, [promoCode, applyPromoCoupon]);

  const handleRemoveCoupon = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    removeCoupon();
  }, [removeCoupon]);

  const handleProceed = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/(app)/(cart)/checkout");
  }, []);

  const handleBrowse = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace("/(app)/(home)");
  }, []);

  if (cartItems.length === 0) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center px-6">
        <Ionicons name="cart-outline" size={80} color="#4f5d7e" className="mb-4" />
        <Text className="text-white text-xl font-black mb-2">Your cart is empty</Text>
        <Text className="text-gray-400 text-sm text-center mb-8 px-4">
          Browse our extensive gourmet listings and add something steaming hot to get started!
        </Text>
        <Pressable 
          onPress={handleBrowse}
          className="bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36] px-8 py-4 rounded-2xl"
          style={({ pressed }) => ({
            transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
          })}
        >
          <Text className="text-white font-bold text-base">Browse Restaurants</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-[#0b0c10]"
    >
      {/* Header */}
      <View className="pt-14 pb-4 px-6 bg-[#121820] border-b border-white/5 flex-row justify-between items-center">
        <View>
          <Text className="text-white font-black text-lg">My Cart</Text>
          <Text className="text-gray-400 text-xs mt-0.5">Ordering from: {restaurantName}</Text>
        </View>
        
        <Pressable 
          onPress={handleBrowse}
          className="flex-row items-center bg-white/5 px-3 py-1.5 rounded-xl"
        >
          <Ionicons name="add" size={14} color="white" />
          <Text className="text-white font-semibold text-xs pl-1">Add items</Text>
        </Pressable>
      </View>

      <ScrollView className="flex-grow px-6 pt-5" showsVerticalScrollIndicator={false}>
        {/* Cart Item rows list */}
        <View className="mb-6">
          {cartItems.map((item) => (
            <CartItem 
              key={item.key}
              item={item}
              onIncrement={updateQuantity}
              onDecrement={updateQuantity}
            />
          ))}
        </View>

        {/* Promo Voucher input box */}
        <View className="mb-6">
          <Text className="text-white font-extrabold text-sm mb-3">Promo Coupon Code</Text>
          
          {coupon ? (
            // Applied promo alert
            <View className="border border-green-500/30 bg-green-500/10 rounded-2xl p-4 flex-row justify-between items-center">
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" className="mr-3" />
                <View>
                  <Text className="text-green-400 font-bold text-sm">Voucher "{coupon.code}" Active</Text>
                  <Text className="text-green-300/80 text-[10px]">
                    {coupon.discountType === "percent" ? `${coupon.discountValue}% OFF` : `$${coupon.discountValue} OFF`} applied!
                  </Text>
                </View>
              </View>
              
              <Pressable 
                onPress={handleRemoveCoupon}
                className="bg-green-500/20 px-3 py-1.5 rounded-xl border border-green-500/25"
              >
                <Text className="text-green-400 font-extrabold text-xs">Remove</Text>
              </Pressable>
            </View>
          ) : (
            // Input form
            <View className="flex-row space-x-3 items-center">
              <View className="flex-1 border border-white/10 bg-[#121820] rounded-2xl p-4 flex-row items-center">
                <Ionicons name="pricetag-outline" size={18} color="#ff5a36" className="mr-3" />
                <TextInput
                  placeholder="Enter code (e.g. FOODIE50)"
                  placeholderTextColor="#5f6d7e"
                  value={promoCode}
                  onChangeText={setPromoCode}
                  autoCapitalize="characters"
                  className="flex-1 text-white font-semibold text-sm h-5"
                />
              </View>

              <Pressable 
                disabled={isValidating || !promoCode.trim()}
                onPress={handleApplyCoupon}
                className={`py-4 px-6 rounded-2xl ${
                  !promoCode.trim() ? "bg-white/5 border border-white/5" : "bg-[#ff5a36] hover:bg-[#ff8e26]"
                }`}
                style={({ pressed }) => ({
                  transform: pressed && promoCode.trim() ? [{ scale: 0.96 }] : [{ scale: 1 }]
                })}
              >
                {isValidating ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className={`font-bold text-sm ${!promoCode.trim() ? "text-gray-500" : "text-white"}`}>Apply</Text>
                )}
              </Pressable>
            </View>
          )}
        </View>

        {/* Precise Billing Receipt details */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-32 space-y-4">
          <Text className="text-white font-black text-sm mb-2">Billing Breakdown</Text>
          
          <View className="flex-row justify-between items-center mt-2">
            <Text className="text-gray-400 text-sm font-semibold">Subtotal</Text>
            <Text className="text-white text-sm font-semibold">${subtotal.toFixed(2)}</Text>
          </View>

          {discount > 0 && (
            <View className="flex-row justify-between items-center mt-2">
              <Text className="text-green-400 text-sm font-semibold">Coupon Deduction</Text>
              <Text className="text-green-400 text-sm font-semibold">-${discount.toFixed(2)}</Text>
            </View>
          )}

          <View className="flex-row justify-between items-center mt-2 pb-4 border-b border-white/5">
            <Text className="text-gray-400 text-sm font-semibold">Delivery Fee</Text>
            <Text className="text-white text-sm font-semibold">
              {deliveryFee === 0 ? <Text className="text-green-400 font-bold">FREE</Text> : `$${deliveryFee.toFixed(2)}`}
            </Text>
          </View>

          <View className="flex-row justify-between items-center pt-2">
            <Text className="text-white font-black text-base">Grand Total</Text>
            <Text className="text-[#ff5a36] font-black text-lg">${total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Floating CTA */}
      <View className="absolute bottom-6 left-6 right-6 z-15">
        <Pressable 
          onPress={handleProceed}
          className="bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36] rounded-2xl p-4.5 flex-row justify-between items-center shadow-lg"
          style={({ pressed }) => ({
            transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
          })}
        >
          <Text className="text-white font-black text-base pl-2">Proceed to Checkout</Text>
          <View className="flex-row items-center">
            <Text className="text-white font-black text-base mr-1">${total.toFixed(2)}</Text>
            <Ionicons name="arrow-forward" size={18} color="white" />
          </View>
        </Pressable>
      </View>

    </KeyboardAvoidingView>
  );
}
