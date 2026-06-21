import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "@/contexts/location-context";
import { createOrder } from "@/services/order.service";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import { PaymentMethod } from "@instant_foodiev1/shared";

export default function CheckoutScreen() {
  const { cartItems, restaurantId, total, subtotal, deliveryFee, discount, clearCart } = useCart();
  const { user, updateWalletLocally } = useAuth();
  const { activeAddress, addressName } = useLocation();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, []);

  const handlePlaceOrder = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    if (!activeAddress) {
      Alert.alert("Delivery Address Required", "Please configure or select a delivery address.");
      return;
    }

    // Wallet Balance Check
    const currentBalance = user?.wallet?.balance || 0;
    if (paymentMethod === "wallet" && currentBalance < total) {
      Alert.alert(
        "Insufficient Balance",
        `Your wallet has $${currentBalance.toFixed(2)}, but the order total is $${total.toFixed(2)}. Please recharge or select Cash.`,
        [
          { text: "Cancel", style: "cancel" },
          { 
            text: "Top Up Wallet", 
            onPress: () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/(app)/(profile)/wallet");
            } 
          }
        ]
      );
      return;
    }

    setIsPlacingOrder(true);
    
    // Prepare API Input
    const orderInput = {
      restaurantId: restaurantId || "",
      items: cartItems.map(item => ({
        menuItemId: item.menuItem._id,
        name: item.menuItem.name,
        qty: item.quantity,
        price: item.menuItem.discountPrice || item.menuItem.price,
        addOns: item.selectedAddOns.map(a => ({ name: a.name, price: a.price }))
      })),
      deliveryAddress: {
        lat: activeAddress.lat,
        lng: activeAddress.lng,
        address: activeAddress.address
      },
      paymentMethod
    };

    try {
      const placedOrder = await createOrder(orderInput);
      
      // Update wallet balance locally if paid via wallet
      if (paymentMethod === "wallet" && user) {
        const remaining = currentBalance - total;
        updateWalletLocally({
          balance: remaining,
          transactions: [
            {
              _id: `tx_ord_${placedOrder._id}`,
              amount: -total,
              type: "debit",
              description: `Payment for Order #${placedOrder._id.substring(placedOrder._id.length - 6).toUpperCase()}`,
              createdAt: new Date().toISOString()
            },
            ...user.wallet.transactions
          ]
        });
      }

      // Complete order flow
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      clearCart();
      
      Alert.alert(
        "Order Placed!",
        "Your order was sent steaming hot to the kitchen. View tracking?",
        [
          { 
            text: "View Orders", 
            onPress: () => router.replace("/(app)/(orders)")
          },
          { 
            text: "Live Tracking", 
            onPress: () => router.replace(`/(app)/(orders)/tracking/${placedOrder._id}`)
          }
        ]
      );

    } catch (e: any) {
      Alert.alert("Order Failed", e.message || "Failed to place your order. Try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  }, [
    activeAddress, 
    user, 
    paymentMethod, 
    total, 
    restaurantId, 
    cartItems, 
    subtotal, 
    deliveryFee, 
    discount, 
    updateWalletLocally, 
    clearCart
  ]);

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
        
        <Text className="text-white font-black text-lg">Order Checkout</Text>
      </View>

      <ScrollView className="px-6 pt-5" showsVerticalScrollIndicator={false}>
        {/* Delivery Address block */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-white font-black text-sm">Delivery Address</Text>
            <Pressable 
              onPress={() => router.push("/(app)/(profile)/addresses")}
              className="bg-white/5 px-2.5 py-1 rounded-xl"
            >
              <Text className="text-[#ff5a36] text-[10px] font-bold uppercase">Change</Text>
            </Pressable>
          </View>
          
          <View className="flex-row items-start">
            <Ionicons name="map" size={18} color="#ff5a36" className="mr-3 mt-0.5" />
            <View className="flex-1 pr-4">
              <Text className="text-gray-300 font-bold text-sm mb-1">
                {activeAddress ? activeAddress.label : "Simulated GPS Target"}
              </Text>
              <Text className="text-gray-400 text-xs leading-4">
                {addressName || "Acquiring geocoded coordinates address..."}
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Methods block */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-6">
          <Text className="text-white font-black text-sm mb-4">Choose Payment Method</Text>

          {/* Option 1: Digital Wallet */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setPaymentMethod("wallet");
            }}
            className={`flex-row justify-between items-center p-3 rounded-2xl border mb-3 ${
              paymentMethod === "wallet" ? "bg-[#ff5a36]/10 border-[#ff5a36]" : "border-white/5 bg-[#1f2833]/50"
            }`}
          >
            <View className="flex-row items-center">
              <Ionicons name="wallet-outline" size={20} color="#ff5a36" className="mr-3" />
              <View>
                <Text className="text-white font-semibold text-sm">Digital Wallet Credits</Text>
                <Text className="text-gray-400 text-[10px] mt-0.5">
                  Balance: <Text className="text-white font-bold">${(user?.wallet?.balance || 0).toFixed(2)}</Text>
                </Text>
              </View>
            </View>
            <View className={`w-5 h-5 rounded-full border items-center justify-center ${paymentMethod === "wallet" ? "border-[#ff5a36]" : "border-white/20"}`}>
              {paymentMethod === "wallet" && <View className="w-2.5 h-2.5 rounded-full bg-[#ff5a36]" />}
            </View>
          </Pressable>

          {/* Option 2: Simulated Stripe Card */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setPaymentMethod("card");
            }}
            className={`flex-row justify-between items-center p-3 rounded-2xl border mb-3 ${
              paymentMethod === "card" ? "bg-[#ff5a36]/10 border-[#ff5a36]" : "border-white/5 bg-[#1f2833]/50"
            }`}
          >
            <View className="flex-row items-center">
              <Ionicons name="card-outline" size={20} color="#ff8e26" className="mr-3" />
              <View>
                <Text className="text-white font-semibold text-sm">Credit / Debit Card</Text>
                <Text className="text-gray-400 text-[10px] mt-0.5">Stripe secure checkout</Text>
              </View>
            </View>
            <View className={`w-5 h-5 rounded-full border items-center justify-center ${paymentMethod === "card" ? "border-[#ff5a36]" : "border-white/20"}`}>
              {paymentMethod === "card" && <View className="w-2.5 h-2.5 rounded-full bg-[#ff5a36]" />}
            </View>
          </Pressable>

          {/* Option 3: COD */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setPaymentMethod("cash");
            }}
            className={`flex-row justify-between items-center p-3 rounded-2xl border ${
              paymentMethod === "cash" ? "bg-[#ff5a36]/10 border-[#ff5a36]" : "border-white/5 bg-[#1f2833]/50"
            }`}
          >
            <View className="flex-row items-center">
              <Ionicons name="cash-outline" size={20} color="#10b981" className="mr-3" />
              <View>
                <Text className="text-white font-semibold text-sm">Cash on Delivery (COD)</Text>
                <Text className="text-gray-400 text-[10px] mt-0.5">Pay standard cash upon arrival</Text>
              </View>
            </View>
            <View className={`w-5 h-5 rounded-full border items-center justify-center ${paymentMethod === "cash" ? "border-[#ff5a36]" : "border-white/20"}`}>
              {paymentMethod === "cash" && <View className="w-2.5 h-2.5 rounded-full bg-[#ff5a36]" />}
            </View>
          </Pressable>

        </View>

        {/* Pricing Summary ledger */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-32 space-y-4">
          <Text className="text-white font-black text-sm mb-3">Order Receipts</Text>
          
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400 text-xs font-semibold">Subtotal</Text>
            <Text className="text-white text-xs font-semibold">${subtotal.toFixed(2)}</Text>
          </View>

          {discount > 0 && (
            <View className="flex-row justify-between items-center mt-2">
              <Text className="text-green-400 text-xs font-semibold">Deductions</Text>
              <Text className="text-green-400 text-xs font-semibold">-${discount.toFixed(2)}</Text>
            </View>
          )}

          <View className="flex-row justify-between items-center mt-2 pb-4 border-b border-white/5">
            <Text className="text-gray-400 text-xs font-semibold">Delivery Fee</Text>
            <Text className="text-white text-xs font-semibold">
              {deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}
            </Text>
          </View>

          <View className="flex-row justify-between items-center pt-2">
            <Text className="text-white font-black text-base">Net Total</Text>
            <Text className="text-[#ff5a36] font-black text-lg">${total.toFixed(2)}</Text>
          </View>
        </View>

      </ScrollView>

      {/* Slide Confirm visual button */}
      <View className="absolute bottom-6 left-6 right-6 z-15">
        <Pressable 
          disabled={isPlacingOrder}
          onPress={handlePlaceOrder}
          className="bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36] rounded-2xl p-4.5 flex-row justify-center items-center shadow-lg"
          style={({ pressed }) => ({
            transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }],
            opacity: pressed || isPlacingOrder ? 0.95 : 1
          })}
        >
          {isPlacingOrder ? (
            <ActivityIndicator color="white" size="small" className="mr-3" />
          ) : (
            <Ionicons name="checkmark-circle-outline" size={20} color="white" className="mr-2" />
          )}
          <Text className="text-white font-black text-lg pl-1">
            {isPlacingOrder ? "Placing Order..." : "Slide to Place Order"}
          </Text>
        </Pressable>
      </View>

    </View>
  );
}
