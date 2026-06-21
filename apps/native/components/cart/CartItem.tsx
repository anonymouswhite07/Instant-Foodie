import React from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { CartItem as CartItemType } from "@/contexts/cart-context";

type CartItemProps = {
  item: CartItemType;
  onIncrement: (key: string, qty: number) => void;
  onDecrement: (key: string, qty: number) => void;
};

export default function CartItem({
  item,
  onIncrement,
  onDecrement
}: CartItemProps) {
  
  const handlePlus = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onIncrement(item.key, item.quantity + 1);
  };

  const handleMinus = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDecrement(item.key, item.quantity - 1);
  };

  const dishPrice = item.menuItem.discountPrice || item.menuItem.price;
  const addonsSum = item.selectedAddOns.reduce((acc, current) => acc + current.price, 0);
  const rowTotal = (dishPrice + addonsSum) * item.quantity;

  return (
    <View className="bg-[#121820] border border-white/5 p-4 rounded-2xl flex-row items-center justify-between mb-3">
      
      {/* Information Column */}
      <View className="flex-1 pr-4">
        <Text className="text-white text-base font-bold mb-1" numberOfLines={1}>
          {item.menuItem.name}
        </Text>
        
        {/* Render selected add-on list */}
        {item.selectedAddOns.length > 0 ? (
          <Text className="text-gray-400 text-xs mb-2 leading-4" numberOfLines={1}>
            {item.selectedAddOns.map((a) => `+ ${a.name}`).join(", ")}
          </Text>
        ) : null}

        <Text className="text-[#ff5a36] font-extrabold text-base">
          ${rowTotal.toFixed(2)}
        </Text>
      </View>

      {/* Numerical Quantity Adjuster */}
      <View className="flex-row items-center border border-white/10 bg-[#1f2833] rounded-xl px-2.5 py-1.5 space-x-3.5">
        <Pressable 
          onPress={handleMinus}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          className="p-1"
        >
          <Ionicons name="remove" size={16} color="white" />
        </Pressable>
        
        <Text className="text-white font-black text-base pl-2 pr-2">
          {item.quantity}
        </Text>
        
        <Pressable 
          onPress={handlePlus}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          className="p-1"
        >
          <Ionicons name="add" size={16} color="white" />
        </Pressable>
      </View>

    </View>
  );
}
