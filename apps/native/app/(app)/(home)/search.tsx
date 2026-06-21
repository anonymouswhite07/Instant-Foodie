import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, ScrollView, ActivityIndicator, Image } from "react-native";
import { listRestaurants } from "@/services/restaurant.service";
import { Restaurant, MenuItem } from "@instant_foodiev1/shared";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import SearchBar from "@/components/home/SearchBar";
import RestaurantCard from "@/components/home/RestaurantCard";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load all restaurants to search locally in the client
  useEffect(() => {
    async function loadData() {
      try {
        const data = await listRestaurants();
        setRestaurants(data);
      } catch (e) {
        console.error("Failed to load search data", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, []);

  const handleSelectRestaurant = useCallback((id: string) => {
    router.push(`/(app)/(home)/restaurant/${id}`);
  }, []);

  // Filtered Restaurant listings based on match keywords
  const matchedRestaurants = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    
    return restaurants.filter((rest) => {
      // Match restaurant name
      if (rest.name.toLowerCase().includes(lowerQuery)) return true;
      
      // Match cuisines
      if (rest.cuisines.some((c) => c.toLowerCase().includes(lowerQuery))) return true;
      
      // Match categories
      if (rest.categories.some((c) => c.toLowerCase().includes(lowerQuery))) return true;
      
      return false;
    });
  }, [query, restaurants]);

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Search Header Wrapper */}
      <View className="pt-14 pb-4 px-6 bg-[#121820] border-b border-white/5 flex-row items-center">
        <Pressable 
          onPress={handleBack}
          className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center mr-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
        </Pressable>

        <View className="flex-1">
          <SearchBar 
            value={query} 
            onChangeText={setQuery} 
            placeholder="Search pizza, tacos, burgers..." 
            editable={true}
          />
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#ff5a36" size="large" />
        </View>
      ) : (
        <ScrollView className="px-6 pt-6" showsVerticalScrollIndicator={false}>
          {query.trim() === "" ? (
            // Landing state before search
            <View className="items-center py-24 justify-center">
              <Ionicons name="search-outline" size={64} color="#4f5d7e" className="mb-4" />
              <Text className="text-white font-extrabold text-lg mb-2 text-center">
                Search Instant Foodie
              </Text>
              <Text className="text-gray-400 text-sm text-center px-8 leading-5">
                Type in gourmet burger joints, local sushi bars, or spicy taco items to browse listings instantly.
              </Text>
            </View>
          ) : matchedRestaurants.length > 0 ? (
            <View className="pb-24">
              <Text className="text-gray-400 text-xs font-semibold mb-4 uppercase tracking-wider">
                Matching Restaurants ({matchedRestaurants.length})
              </Text>
              
              {matchedRestaurants.map((restaurant) => (
                <RestaurantCard 
                  key={restaurant._id}
                  restaurant={restaurant}
                  onPress={handleSelectRestaurant}
                />
              ))}
            </View>
          ) : (
            // Empty matches state
            <View className="items-center py-20 justify-center">
              <Ionicons name="alert-circle-outline" size={64} color="#ff5a36" className="mb-4" />
              <Text className="text-white font-extrabold text-lg mb-2">No results found</Text>
              <Text className="text-gray-400 text-sm text-center px-12">
                We couldn't find any restaurants or cuisines matching <Text className="text-white font-bold">"{query}"</Text>. Try check typing!
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
