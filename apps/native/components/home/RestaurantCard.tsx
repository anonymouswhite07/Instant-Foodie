import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Restaurant } from "@instant_foodiev1/shared";

type RestaurantCardProps = {
  restaurant: Restaurant;
  onPress: (id: string) => void;
};

export default function RestaurantCard({
  restaurant,
  onPress
}: RestaurantCardProps) {
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(restaurant._id);
  };

  return (
    <Pressable
      onPress={handlePress}
      className="bg-[#121820] rounded-3xl overflow-hidden border border-white/5 shadow-lg mb-4"
      style={({ pressed }) => ({
        transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }],
        opacity: pressed ? 0.95 : 1
      })}
    >
      {/* Banner */}
      <View className="h-44 w-full relative">
        <Image 
          source={{ uri: restaurant.banner }} 
          className="w-full h-full"
          resizeMode="cover"
        />
        {/* Rating Floating Badge */}
        <View className="absolute top-4 right-4 bg-black/75 border border-white/10 rounded-xl px-2.5 py-1.5 flex-row items-center">
          <Ionicons name="star" size={14} color="#ff8e26" className="mr-1" />
          <Text className="text-white text-xs font-black pl-1">
            {restaurant.rating.toFixed(1)}
          </Text>
        </View>
      </View>

      {/* Profile Details */}
      <View className="p-5 flex-row">
        {/* Logo */}
        <View className="w-12 h-12 rounded-2xl overflow-hidden mr-4 border border-white/10 bg-[#1f2833] justify-center items-center">
          {restaurant.logo ? (
            <Image 
              source={{ uri: restaurant.logo }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Ionicons name="restaurant" size={20} color="#ff5a36" />
          )}
        </View>

        {/* Info */}
        <View className="flex-1 justify-center">
          <Text className="text-white text-lg font-bold mb-1" numberOfLines={1}>
            {restaurant.name}
          </Text>
          
          <Text className="text-gray-400 text-xs mb-3" numberOfLines={1}>
            {restaurant.categories.join(" • ")}
          </Text>

          {/* Logistics Indicators */}
          <View className="flex-row items-center space-x-4">
            <View className="flex-row items-center mr-4">
              <Ionicons name="time-outline" size={14} color="#ff5a36" className="mr-1" />
              <Text className="text-gray-300 text-xs font-semibold pl-1">20-30 mins</Text>
            </View>
            
            <View className="flex-row items-center">
              <Ionicons name="wallet-outline" size={14} color="#ff8e26" className="mr-1" />
              <Text className="text-gray-300 text-xs font-semibold pl-1">Free Del. over $40</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
