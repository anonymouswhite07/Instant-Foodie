import React, { useCallback } from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

type RatingProps = {
  rating: number;
  maxStars?: number;
  size?: number;
  color?: string;
  onRatingChange?: (rating: number) => void;
  style?: any;
};

export default function Rating({
  rating,
  maxStars = 5,
  size = 20,
  color = "#ff8e26",
  onRatingChange,
  style
}: RatingProps) {
  
  const handleStarPress = useCallback((index: number) => {
    if (onRatingChange) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onRatingChange(index);
    }
  }, [onRatingChange]);

  return (
    <View className="flex-row items-center" style={style}>
      {[...Array(maxStars)].map((_, idx) => {
        const starIndex = idx + 1;
        const isFull = starIndex <= rating;
        const isHalf = starIndex - 0.5 <= rating && starIndex > rating;

        let iconName: "star" | "star-half" | "star-outline" = "star-outline";
        if (isFull) iconName = "star";
        else if (isHalf) iconName = "star-half";

        return (
          <Pressable
            key={idx}
            disabled={!onRatingChange}
            onPress={() => handleStarPress(starIndex)}
            style={{ paddingHorizontal: 2 }}
          >
            <Ionicons name={iconName} size={size} color={color} />
          </Pressable>
        );
      })}
    </View>
  );
}
