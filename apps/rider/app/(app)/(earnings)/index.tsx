import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Pressable, TextInput, Modal } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { getRiderEarningsHistory } from "@/services/order.service";
import { requestRiderPayout } from "@/services/user.service";
import { Order } from "@instant_foodiev1/shared";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AnimatedButton from "@/components/common/AnimatedButton";
import EarningsChart from "@/components/earnings/EarningsChart";

export default function EarningsDashboardScreen() {
  const { rider, updateRiderLocally } = useAuth();
  
  const [history, setHistory] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCashoutModalVisible, setIsCashoutModalVisible] = useState(false);
  const [cashoutAmount, setCashoutAmount] = useState("");
  const [isSubmittingPayout, setIsSubmittingPayout] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadEarningsDetails = useCallback(async () => {
    try {
      const res = await getRiderEarningsHistory();
      setHistory(res.history || []);
    } catch (e) {
      console.warn("Sandbox earnings history fallback active.", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEarningsDetails();
  }, [loadEarningsDetails]);

  const handleCashoutSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const amount = Number(cashoutAmount);
    
    if (isNaN(amount) || amount <= 0) {
      setErrorMsg("Please enter a valid payout transfer amount.");
      return;
    }
    if (rider && amount > rider.earnings.week) {
      setErrorMsg(`Insufficient weekly balance. Max cashout is $${rider.earnings.week.toFixed(2)}`);
      return;
    }

    setErrorMsg("");
    setIsSubmittingPayout(true);

    try {
      const res = await requestRiderPayout(amount);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Update local context
      if (rider) {
        const updated = {
          ...rider,
          earnings: res.earnings,
          withdrawalRequests: res.withdrawalRequests
        };
        updateRiderLocally(updated);
      }

      setIsCashoutModalVisible(false);
      setCashoutAmount("");
      loadEarningsDetails(); // Refresh completed history
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to process transfer. Try again later.");
    } finally {
      setIsSubmittingPayout(false);
    }
  }, [cashoutAmount, rider, updateRiderLocally, loadEarningsDetails]);

  if (isLoading || !rider) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0b0c10] pt-12">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        
        {/* Header Summary */}
        <View className="px-6 py-4 border-b border-white/5 bg-[#121820] flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-orange-500 font-extrabold text-[10px] uppercase tracking-widest">REVENUE STATS</Text>
            <Text className="text-white text-base font-black">Financial Console</Text>
          </View>
          
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              loadEarningsDetails();
            }}
            className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center"
          >
            <Ionicons name="refresh" size={16} color="#aaa" />
          </Pressable>
        </View>

        {/* Earning bar chart */}
        <View className="mx-6">
          <EarningsChart weeklyTotal={rider.earnings.week} />
        </View>

        {/* Balance and Cashout Banner */}
        <View className="mx-6 p-6 rounded-3xl bg-[#121820] border border-white/5 flex-row justify-between items-center mb-6">
          <View className="flex-1">
            <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider">AVAILABLE WEEKLY BALANCES</Text>
            <Text className="text-white text-2xl font-black mt-1">
              ${rider.earnings.week.toFixed(2)}
            </Text>
            <Text className="text-gray-400 text-xs mt-1">Transferable to verified bank account</Text>
          </View>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setIsCashoutModalVisible(true);
            }}
            className="py-3 px-4 rounded-xl bg-[#ff5a36] hover:bg-[#ff8e26]"
            style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
          >
            <Text className="text-white font-black text-xs uppercase tracking-wider">Cash Out</Text>
          </Pressable>
        </View>

        {/* Transaction History log list */}
        <View className="mx-6 bg-[#121820] border border-white/5 rounded-3xl p-6">
          <Text className="text-white font-extrabold text-sm mb-4">Completed Delivery Logs</Text>
          
          {history.length > 0 ? (
            history.map((order) => {
              const payout = (Number(order.deliveryFee) + 2.00).toFixed(2);
              return (
                <View key={order._id} className="flex-row justify-between items-center py-3 border-b border-white/5 last:border-b-0">
                  <View className="flex-row items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500/10 justify-center items-center mr-3">
                      <Ionicons name="checkmark-done" size={16} color="#10b981" />
                    </View>
                    <View>
                      <Text className="text-white font-bold text-sm" numberOfLines={1}>{order.restaurantName}</Text>
                      <Text className="text-gray-400 text-[10px] mt-0.5">Order #{order._id.slice(-6).toUpperCase()}</Text>
                    </View>
                  </View>
                  <Text className="text-green-400 font-black text-sm">+${payout}</Text>
                </View>
              );
            })
          ) : (
            <View className="items-center py-8">
              <Ionicons name="receipt-outline" size={32} color="#4f5d7e" className="mb-2" />
              <Text className="text-gray-400 text-xs font-bold">No delivery records found.</Text>
            </View>
          )}
        </View>

      </ScrollView>

      {/* Cashout Modal Drawer */}
      <Modal
        visible={isCashoutModalVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
      >
        <View className="flex-1 bg-black/80 justify-center items-center px-6">
          <View className="w-full max-w-[320px] bg-[#121820] border border-white/5 rounded-3xl p-6 relative">
            
            <View className="absolute top-4 right-4">
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setIsCashoutModalVisible(false);
                  setCashoutAmount("");
                  setErrorMsg("");
                }}
              >
                <Ionicons name="close-circle" size={24} color="#666" />
              </Pressable>
            </View>

            <View className="items-center my-4">
              <Ionicons name="wallet-sharp" size={36} color="#ff5a36" className="mb-2" />
              <Text className="text-white font-black text-lg">Cashout Balance</Text>
              <Text className="text-gray-400 text-xs text-center mt-1">
                Max transferable is ${rider.earnings.week.toFixed(2)}
              </Text>
            </View>

            <View className="space-y-4 my-4">
              <Text className="text-gray-300 font-bold text-xs">AMOUNT TO CASHOUT ($)</Text>
              
              <TextInput
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor="#666"
                value={cashoutAmount}
                onChangeText={val => {
                  setCashoutAmount(val);
                  if (errorMsg) setErrorMsg("");
                }}
                className="border border-white/10 bg-black/35 rounded-xl p-3.5 text-white font-black text-center text-xl mt-2"
                autoFocus
              />

              {errorMsg ? (
                <Text className="text-red-500 font-bold text-xs mt-2 text-center">
                  ⚠️ {errorMsg}
                </Text>
              ) : null}
            </View>

            <View className="mt-6">
              <AnimatedButton
                title="Initiate Transfer"
                loading={isSubmittingPayout}
                onPress={handleCashoutSubmit}
                className="py-3.5 rounded-xl"
              />
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}
