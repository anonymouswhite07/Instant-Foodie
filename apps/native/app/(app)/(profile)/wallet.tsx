import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { topupWallet } from "@/services/user.service";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

export default function WalletScreen() {
  const { user, refreshProfile } = useAuth();
  const [rechargeVal, setRechargeVal] = useState("");
  const [isTopupLoading, setIsTopupLoading] = useState(false);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, []);

  const handleQuickAdd = useCallback((amt: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRechargeVal(amt.toString());
  }, []);

  const handleRecharge = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const amount = Number(rechargeVal);
    
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid Amount", "Please input a positive number amount to recharge.");
      return;
    }

    setIsTopupLoading(true);
    try {
      await topupWallet(amount);
      await refreshProfile();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setRechargeVal("");
      Alert.alert("Wallet Refilled", `Steaming credits topped up! Added $${amount.toFixed(2)} to your balance.`);
    } catch (e) {
      Alert.alert("Topup Failed", "Failed to refill wallet credits.");
    } finally {
      setIsTopupLoading(false);
    }
  }, [rechargeVal, refreshProfile]);

  const balance = user?.wallet?.balance || 0;
  const transactions = user?.wallet?.transactions || [];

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
        
        <Text className="text-white font-black text-lg">My Wallet</Text>
      </View>

      <ScrollView className="px-6 pt-5" showsVerticalScrollIndicator={false}>
        
        {/* Wallet Balance Card Display */}
        <View className="bg-gradient-to-br from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36] p-6 rounded-3xl mb-6 relative overflow-hidden shadow-lg shadow-orange-500/10">
          <View className="absolute right-[-20px] bottom-[-20px] opacity-10">
            <Ionicons name="card" size={150} color="white" />
          </View>

          <Text className="text-white/80 text-[10px] font-black uppercase tracking-wider mb-1">AVAILABLE BALANCE</Text>
          <Text className="text-white text-3xl font-black mb-6">${balance.toFixed(2)}</Text>
          
          <View className="flex-row items-center justify-between">
            <Text className="text-white/90 text-xs font-semibold">Instant Checkout Active</Text>
            <View className="bg-white/20 rounded-lg px-2 py-0.5">
              <Text className="text-white text-[9px] font-black uppercase">Secure</Text>
            </View>
          </View>
        </View>

        {/* Reload section */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-6">
          <Text className="text-white font-black text-sm mb-3">Recharge Wallet Credits</Text>
          <Text className="text-gray-400 text-xs mb-4">Fast reload credits instantly to bypass card checkouts.</Text>

          {/* Quick pills */}
          <View className="flex-row justify-between mb-4">
            {[10, 25, 50, 100].map((val) => (
              <Pressable
                key={val}
                onPress={() => handleQuickAdd(val)}
                className={`py-2.5 px-3 rounded-xl border flex-1 mr-2 last:mr-0 items-center ${
                  rechargeVal === val.toString() ? "bg-[#ff5a36] border-[#ff5a36]" : "bg-[#1f2833]/50 border-white/5"
                }`}
              >
                <Text className="text-white font-extrabold text-xs">+${val}</Text>
              </Pressable>
            ))}
          </View>

          {/* Form */}
          <View className="flex-row space-x-3 items-center">
            <View className="flex-1 border border-white/10 bg-[#1f2833] rounded-xl p-3.5 flex-row items-center">
              <Text className="text-white font-black text-sm pr-2">$</Text>
              <TextInput
                keyboardType="numeric"
                placeholder="Custom amount..."
                placeholderTextColor="#5f6d7e"
                value={rechargeVal}
                onChangeText={setRechargeVal}
                className="flex-1 text-white font-semibold text-sm h-5"
              />
            </View>

            <Pressable 
              disabled={isTopupLoading || !rechargeVal.trim()}
              onPress={handleRecharge}
              className={`py-4 px-6 rounded-xl ${
                !rechargeVal.trim() ? "bg-white/5 border border-white/5" : "bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]"
              }`}
              style={({ pressed }) => ({
                transform: pressed && rechargeVal.trim() ? [{ scale: 0.98 }] : [{ scale: 1 }]
              })}
            >
              {isTopupLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white font-bold text-xs">Refill</Text>
              )}
            </Pressable>
          </View>
        </View>

        {/* Transaction History log */}
        <View className="mb-32">
          <Text className="text-white font-extrabold text-sm mb-4">Transaction History Logs</Text>
          
          {transactions.length > 0 ? (
            transactions.map((tx) => {
              const isCredit = tx.type === "credit";
              const dateStr = new Date(tx.createdAt).toLocaleDateString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              });

              return (
                <View 
                  key={tx._id || Math.random().toString()}
                  className="bg-[#121820] border border-white/5 p-4.5 rounded-2xl flex-row items-center justify-between mb-3"
                >
                  <View className="flex-row items-center flex-1 pr-4">
                    <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
                      isCredit ? "bg-green-500/10" : "bg-orange-500/10"
                    }`}>
                      <Ionicons 
                        name={isCredit ? "arrow-down-circle" : "arrow-up-circle"} 
                        size={16} 
                        color={isCredit ? "#10b981" : "#ff5a36"} 
                      />
                    </View>

                    <View className="flex-grow">
                      <Text className="text-white font-bold text-xs" numberOfLines={1}>{tx.description}</Text>
                      <Text className="text-gray-500 text-[10px] font-semibold mt-0.5">{dateStr}</Text>
                    </View>
                  </View>

                  <Text className={`font-black text-sm ${isCredit ? "text-green-500" : "text-gray-300"}`}>
                    {isCredit ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
                  </Text>
                </View>
              );
            })
          ) : (
            <View className="items-center py-8 justify-center bg-[#121820] p-4 rounded-3xl border border-white/5">
              <Ionicons name="receipt" size={32} color="#4f5d7e" className="mb-2" />
              <Text className="text-gray-400 font-bold text-xs">No transactions recorded.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}
