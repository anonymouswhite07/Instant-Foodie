import React, { useCallback } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const CATEGORIES = [
  { id: "all", name: "All", icon: "burger" },
  { id: "Pizza", name: "Pizza", icon: "pizza-slice" },
  { id: "Burgers", name: "Burgers", icon: "burger" },
  { id: "Sushi", name: "Sushi", icon: "fish" },
  { id: "Mexican", name: "Mexican", icon: "pepper-hot" },
  { id: "Asian", name: "Asian", icon: "bowl-food" },
  { id: "Italian", name: "Italian", icon: "bowl-rice" },
  { id: "Desserts", name: "Desserts", icon: "ice-cream" },
];

type CategoryScrollProps = {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
};

export default function CategoryScroll({
  selectedCategory,
  onSelectCategory
}: CategoryScrollProps) {
  
  const handleCategoryPress = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectCategory(id);
  }, [onSelectCategory]);

  return (
    <View className="mb-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24 }}
      >
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => handleCategoryPress(cat.id)}
              className={`mr-4 items-center justify-center py-3 px-5 rounded-2xl border ${
                isActive 
                  ? "bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36] border-[#ff5a36]" 
                  : "bg-[#121820] border-white/5"
              }`}
              style={({ pressed }) => ({
                transform: pressed ? [{ scale: 0.96 }] : [{ scale: 1 }]
              })}
            >
              <View className="flex-row items-center justify-center space-x-2">
                <FontAwesome6 
                  name={cat.icon} 
                  size={14} 
                  color={isActive ? "white" : "#ff5a36"} 
                  className="mr-2"
                />
                <Text 
                  className={`font-bold text-sm ${
                    isActive ? "text-white" : "text-gray-300"
                  }`}
                >
                  {cat.name}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
