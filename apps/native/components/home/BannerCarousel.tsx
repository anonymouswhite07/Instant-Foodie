import React from "react";
import { View, Text, ScrollView, Image, useWindowDimensions, Pressable } from "react-native";
import * as Haptics from "expo-haptics";

const PROMO_BANNERS = [
  {
    id: "promo_1",
    title: "Double Pepperoni Feast",
    subtitle: "50% OFF TODAY ONLY",
    code: "FOODIE50",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "promo_2",
    title: "Kyoto Sakura Sushi",
    subtitle: "Free Delivery Above $40",
    code: "FREEDEL",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "promo_3",
    title: "The Beast Signature Burger",
    subtitle: "$10 flat discount code",
    code: "INSTANT10",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400"
  }
];

type BannerCarouselProps = {
  onBannerPress?: (couponCode: string) => void;
};

export default function BannerCarousel({ onBannerPress }: BannerCarouselProps) {
  const { width } = useWindowDimensions();
  const cardWidth = width - 48; // Leaves a padding overlap

  const handleBannerClick = (code: string) => {
    if (onBannerPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onBannerPress(code);
    }
  };

  return (
    <View className="my-6">
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={cardWidth + 16}
        contentContainerStyle={{ paddingHorizontal: 24 }}
      >
        {PROMO_BANNERS.map((banner) => (
          <Pressable
            key={banner.id}
            onPress={() => handleBannerClick(banner.code)}
            style={{ width: cardWidth }}
            className="mr-4 h-40 rounded-3xl overflow-hidden relative border border-white/5 shadow-lg"
          >
            <Image 
              source={{ uri: banner.image }}
              className="w-full h-full absolute opacity-90"
              resizeMode="cover"
            />
            {/* Immersive Dark overlay gradient */}
            <View className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent bg-black/40" />

            {/* Info logs */}
            <View className="absolute bottom-4 left-5 right-5 justify-end">
              <Text className="text-xs font-extrabold text-[#ff8e26] uppercase mb-1 tracking-wider">
                {banner.subtitle}
              </Text>
              <Text className="text-white text-xl font-black mb-1 drop-shadow-md">
                {banner.title}
              </Text>
              
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-300 text-xs font-semibold">
                  Tap to apply: <Text className="text-white font-black underline">{banner.code}</Text>
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
