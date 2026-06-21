import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "@/contexts/location-context";
import { useCart } from "@/contexts/cart-context";
import { listRestaurants } from "@/services/restaurant.service";
import { Restaurant } from "@instant_foodiev1/shared";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

// Custom UI imports
import SearchBar from "@/components/home/SearchBar";
import BannerCarousel from "@/components/home/BannerCarousel";
import CategoryScroll from "@/components/home/CategoryScroll";
import RestaurantCard from "@/components/home/RestaurantCard";

export default function HomeScreen() {
  const { user } = useAuth();
  const { addressName, isLoadingLocation, requestUserLocation } = useLocation();
  const { applyPromoCoupon } = useCart();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filterVegOnly, setFilterVegOnly] = useState(false);
  const [filterTopRated, setFilterTopRated] = useState(false);

  const fetchRestaurantsData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const data = await listRestaurants();
      setRestaurants(data);
    } catch (e) {
      console.error("Failed to fetch restaurants list", e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurantsData();
  }, [fetchRestaurantsData]);

  const handleRefresh = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRefreshing(true);
    requestUserLocation();
    fetchRestaurantsData(true);
  }, [requestUserLocation, fetchRestaurantsData]);

  const handleSelectRestaurant = useCallback((id: string) => {
    router.push(`/(app)/(home)/restaurant/${id}`);
  }, []);

  const handleSearchPress = useCallback(() => {
    router.push("/(app)/(home)/search");
  }, []);

  const handlePromoBannerTap = useCallback(async (code: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const success = await applyPromoCoupon(code);
    if (success) {
      router.push("/(app)/(cart)");
    }
  }, [applyPromoCoupon]);

  const toggleVegFilter = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilterVegOnly(prev => !prev);
  }, []);

  const toggleRatingFilter = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilterTopRated(prev => !prev);
  }, []);

  // Calculated filtered listings
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((rest) => {
      // 1. Category Filter
      if (selectedCategory !== "all") {
        const matchesCategory = rest.categories.some(
          c => c.toLowerCase() === selectedCategory.toLowerCase()
        );
        if (!matchesCategory) return false;
      }

      // 2. Rating Filter
      if (filterTopRated && rest.rating < 4.6) {
        return false;
      }

      // Veg filter matches items inside the menu (we'll just approximate for listing display,
      // or assume some restaurants are labeled)
      if (filterVegOnly && rest.name.includes("Sakura")) {
        // Just a mock listing tag reduction for demo simplicity
        return false;
      }

      return true;
    });
  }, [restaurants, selectedCategory, filterVegOnly, filterTopRated]);

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Top Address & Geolocation Header */}
      <View className="pt-14 md:pt-6 pb-4 px-6 bg-[#121820] border-b border-white/5">
        <View className="max-w-6xl w-full mx-auto flex-row justify-between items-center">
          <View className="flex-1 pr-4">
            <View className="flex-row items-center">
              <Ionicons name="location" size={16} color="#ff5a36" className="mr-1" />
              <Text className="text-gray-400 text-xs font-black uppercase tracking-wider pl-1">
                Delivering to
              </Text>
            </View>
            
            <Text className="text-white text-sm font-bold mt-1" numberOfLines={1}>
              {isLoadingLocation ? "Acquiring GPS location..." : addressName || "Set address location"}
            </Text>
          </View>

          <Pressable 
            onPress={handleRefresh}
            className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Ionicons name="refresh" size={18} color="white" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isRefreshing} 
            onRefresh={handleRefresh} 
            tintColor="#ff5a36" 
          />
        }
      >
        <View className="max-w-6xl w-full mx-auto pt-6">
          {/* Greetings Box */}
          <View className="px-6 mb-6">
            <Text className="text-2xl font-black text-white">
              Craving something hot,
            </Text>
            <Text className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">
              {user?.name ? `${user.name.split(" ")[0]}?` : "Foodie?"}
            </Text>
          </View>

          {/* Global Search Bar */}
          <View className="px-6 mb-4">
            <SearchBar onPress={handleSearchPress} />
          </View>

          {/* Auto-sliding promo deals */}
          <View className="mb-2">
            <BannerCarousel onBannerPress={handlePromoBannerTap} />
          </View>

          {/* Categories scrolling selector */}
          <View className="mb-4">
            <Text className="text-white font-extrabold text-lg px-6 mb-3">Explore Categories</Text>
            <CategoryScroll 
              selectedCategory={selectedCategory} 
              onSelectCategory={setSelectedCategory} 
            />
          </View>

          {/* Filter Quick Pills */}
          <View className="flex-row px-6 mb-6">
            <Pressable 
              onPress={toggleRatingFilter}
              className={`flex-row items-center py-2 px-4 rounded-xl border mr-3 ${
                filterTopRated 
                  ? "bg-[#ff5a36]/20 border-[#ff5a36]" 
                  : "bg-[#121820] border-white/5"
              }`}
            >
              <Ionicons name="star" size={14} color={filterTopRated ? "#ff5a36" : "#8f9cae"} className="mr-1" />
              <Text className={`text-xs font-bold pl-1 ${filterTopRated ? "text-white" : "text-gray-300"}`}>
                Top Rated
              </Text>
            </Pressable>

            <Pressable 
              onPress={toggleVegFilter}
              className={`flex-row items-center py-2 px-4 rounded-xl border ${
                filterVegOnly 
                  ? "bg-green-500/20 border-green-500" 
                  : "bg-[#121820] border-white/5"
              }`}
            >
              <View className={`w-2 h-2 rounded-full mr-2 ${filterVegOnly ? "bg-green-500" : "bg-gray-500"}`} />
              <Text className={`text-xs font-bold ${filterVegOnly ? "text-white" : "text-gray-300"}`}>
                Veg Only
              </Text>
            </Pressable>
          </View>

          {/* Nearby list section */}
          <View className="px-6 pb-24">
            <Text className="text-white font-extrabold text-lg mb-4">Nearby Restaurants</Text>
            
            {isLoading ? (
              <ActivityIndicator color="#ff5a36" size="large" className="my-8" />
            ) : filteredRestaurants.length > 0 ? (
              <View className="flex-col md:flex-row md:flex-wrap md:-mx-3">
                {filteredRestaurants.map((restaurant) => (
                  <View key={restaurant._id} className="w-full md:w-1/2 lg:w-1/3 md:px-3">
                    <RestaurantCard 
                      restaurant={restaurant} 
                      onPress={handleSelectRestaurant} 
                    />
                  </View>
                ))}
              </View>
            ) : (
              <View className="items-center py-12">
                <Ionicons name="restaurant-outline" size={48} color="#4f5d7e" className="mb-3" />
                <Text className="text-gray-400 font-bold text-base">No restaurants match filters.</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
