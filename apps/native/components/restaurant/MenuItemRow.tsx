import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { MenuItem } from "@instant_foodiev1/shared";

type MenuItemRowProps = {
  item: MenuItem;
  onAddPress: (item: MenuItem) => void;
  style?: any;
};

export default function MenuItemRow({
  item,
  onAddPress,
  style
}: MenuItemRowProps) {
  
  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAddPress(item);
  };

  const showDiscount = item.discountPrice && item.discountPrice < item.price;

  return (
    <Pressable
      onPress={handleAdd}
      className="flex-row bg-[#121820] border border-white/5 p-4 rounded-2xl mb-3 items-center justify-between"
      style={({ pressed }) => [
        style,
        {
          transform: pressed ? [{ scale: 0.99 }] : [{ scale: 1 }]
        }
      ]}
    >
      {/* Details Box */}
      <View className="flex-1 pr-4">
        {/* Indicators */}
        <View className="flex-row items-center mb-1.5 space-x-2">
          {/* Veg / Non-Veg badge */}
          <View className={`w-3.5 h-3.5 border ${item.isVeg ? "border-green-500" : "border-red-500"} p-[2px] justify-center items-center mr-2`}>
            <View className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? "bg-green-500" : "bg-red-500"}`} />
          </View>

          {/* Special tags (e.g. Best Seller) */}
          {item.tags && item.tags.length > 0 && (
            <View className="bg-orange-500/10 px-2 py-0.5 rounded-md">
              <Text className="text-[#ff8e26] text-[10px] font-bold uppercase">{item.tags[0]}</Text>
            </View>
          )}
        </View>

        {/* Title & Desc */}
        <Text className="text-white text-base font-bold mb-1" numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="text-gray-400 text-xs leading-4 mb-2" numberOfLines={2}>
          {item.description}
        </Text>

        {/* Price logs */}
        <View className="flex-row items-center">
          {showDiscount ? (
            <>
              <Text className="text-[#ff5a36] font-extrabold text-base mr-2">
                ${item.discountPrice?.toFixed(2)}
              </Text>
              <Text className="text-gray-500 line-through text-xs">
                ${item.price.toFixed(2)}
              </Text>
            </>
          ) : (
            <Text className="text-white font-extrabold text-base">
              ${item.price.toFixed(2)}
            </Text>
          )}
        </View>
      </View>

      {/* Visual Image & Floating add button */}
      <View className="relative">
        <View className="w-20 h-20 rounded-xl overflow-hidden border border-white/10 bg-[#1f2833]">
          {item.image ? (
            <Image 
              source={{ uri: item.image }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full justify-center items-center">
              <Ionicons name="pizza" size={28} color="#4f5d7e" />
            </View>
          )}
        </View>

        {/* Add trigger */}
        <Pressable 
          onPress={handleAdd}
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-[#ff5a36] hover:bg-[#ff8e26] px-3.5 py-1.5 rounded-full flex-row items-center border border-[#0b0c10] shadow-md"
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1
          })}
        >
          <Ionicons name="add" size={14} color="white" />
          <Text className="text-white font-black text-xs pl-1">ADD</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}
