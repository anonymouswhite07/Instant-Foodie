import React, { useState, useCallback } from "react";
import { View, Text, Image, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

const ONBOARDING_SLIDES = [
  {
    id: "slide_1",
    title: "Vast Culinary Choices",
    description: "Explore culinary masterworks and local favorites customized exactly to your palate. Instant Foodie serves what you crave, when you crave it.",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=500"
  },
  {
    id: "slide_2",
    title: "Lightning Speed Delivery",
    description: "Watch your order move in real-time. Our elite courier network brings your delicious meals steaming hot straight to your coordinates.",
    image: "https://images.unsplash.com/photo-1526367790999-015078648c7e?auto=format&fit=crop&q=80&w=500"
  },
  {
    id: "slide_3",
    title: "Instant Wallet Checkout",
    description: "Refill credits seamlessly, claim cash coupon vouchers, accumulate loyalty badges, and order in one single slider.",
    image: "https://images.unsplash.com/photo-1579621970795-87facc2f976d?auto=format&fit=crop&q=80&w=500"
  }
];

export default function OnboardingScreen() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const { width } = useWindowDimensions();

  const handleNextPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentSlideIndex < ONBOARDING_SLIDES.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
    } else {
      router.replace("/(auth)/login");
    }
  }, [currentSlideIndex]);

  const handleSkipPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace("/(auth)/login");
  }, []);

  const activeSlide = ONBOARDING_SLIDES[currentSlideIndex];

  return (
    <View className="flex-1 bg-[#0b0c10] justify-between px-6 pt-16 pb-12">
      {/* Top action row */}
      <View className="flex-row justify-between items-center">
        <Text className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">
          INSTANT FOODIE
        </Text>
        {currentSlideIndex < ONBOARDING_SLIDES.length - 1 && (
          <Pressable onPress={handleSkipPress}>
            <Text className="text-gray-400 font-medium text-base">Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Main Slide Carousel container */}
      <View className="items-center my-8">
        <View 
          className="rounded-3xl overflow-hidden shadow-2xl mb-8 border border-white/10"
          style={{ width: width - 48, height: width - 48 }}
        >
          <Image 
            source={{ uri: activeSlide.image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>

        <Text className="text-2xl font-bold text-white text-center mb-3 px-4">
          {activeSlide.title}
        </Text>
        <Text className="text-gray-400 text-center px-6 leading-6 text-sm">
          {activeSlide.description}
        </Text>
      </View>

      {/* Footer operations */}
      <View className="w-full items-center">
        {/* Bullet Progress Indicators */}
        <View className="flex-row justify-center mb-8">
          {ONBOARDING_SLIDES.map((_, idx) => (
            <View 
              key={_.id}
              className={`h-2 rounded-full mx-1 ${
                idx === currentSlideIndex 
                  ? "w-6 bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]" 
                  : "w-2 bg-white/20"
              }`}
            />
          ))}
        </View>

        {/* CTA Orange Button */}
        <Pressable 
          onPress={handleNextPress}
          className="w-full py-4 rounded-2xl overflow-hidden bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]"
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
          })}
        >
          <Text className="text-white text-center text-lg font-bold">
            {currentSlideIndex === ONBOARDING_SLIDES.length - 1 ? "Get Started" : "Continue"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
