import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, ScrollView, ActivityIndicator, Image, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { getRestaurantDetail } from "@/services/restaurant.service";
import { useCart } from "@/contexts/cart-context";
import { Restaurant, MenuItem } from "@instant_foodiev1/shared";
import MenuItemRow from "@/components/restaurant/MenuItemRow";

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { addToCart, cartItems } = useCart();

  const [restaurant, setRestaurant] = useState<(Restaurant & { menu: MenuItem[] }) | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    async function loadData() {
      const restId = id || "";
      if (!restId) return;
      try {
        const data = await getRestaurantDetail(restId);
        setRestaurant(data);
      } catch (e) {
        console.error("Failed to load restaurant profile detail", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  // Extract unique category names inside restaurant menu items for dynamic subtabs
  const menuCategories = useMemo(() => {
    if (!restaurant) return [];
    const names = new Set<string>();
    restaurant.menu.forEach((item) => {
      // Just map name string or categorizations
      const label = item.categoryId === "cat_pizza" ? "Pizza" 
                  : item.categoryId === "cat_burger" ? "Burgers" 
                  : item.categoryId === "cat_sushi" ? "Sushi" 
                  : item.categoryId === "cat_mexican" ? "Mexican"
                  : "Sides & Extras";
      names.add(label);
    });
    return ["All Items", ...Array.from(names)];
  }, [restaurant]);

  // Handle dish additions
  const handleItemAdd = useCallback((item: MenuItem) => {
    if (!restaurant) return;
    
    // If the dish has customizable add-ons, navigate to detail customizer page instead of fast adding
    if (item.addOns && item.addOns.length > 0) {
      router.push({
        pathname: "/(app)/(home)/item/[id]",
        params: { id: item._id, restaurantId: restaurant._id }
      });
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addToCart(item, 1, [], {
        _id: restaurant._id,
        name: restaurant.name,
        logo: restaurant.logo || ""
      });
    }
  }, [restaurant, addToCart, router]);

  // Filter menu items by active subtab category
  const filteredMenu = useMemo(() => {
    if (!restaurant) return [];
    if (activeCategory === "all" || activeCategory === "All Items") {
      return restaurant.menu;
    }
    
    return restaurant.menu.filter((item) => {
      const label = item.categoryId === "cat_pizza" ? "Pizza" 
                  : item.categoryId === "cat_burger" ? "Burgers" 
                  : item.categoryId === "cat_sushi" ? "Sushi" 
                  : item.categoryId === "cat_mexican" ? "Mexican"
                  : "Sides & Extras";
      return label === activeCategory;
    });
  }, [restaurant, activeCategory]);

  if (isLoading || !restaurant) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

  // Count items from this restaurant inside cart to display a floating cart preview bar
  const restaurantCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Floating Back Navigation overlay */}
      <View className="absolute top-12 left-6 z-10">
        <Pressable 
          onPress={handleBack}
          className="w-10 h-10 rounded-2xl bg-black/60 border border-white/10 justify-center items-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View className="h-60 w-full relative">
          <Image 
            source={{ uri: restaurant.banner }}
            className="w-full h-full"
            resizeMode="cover"
          />
          <View className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent bg-black/30" />
          
          {/* Cover Info */}
          <View className="absolute bottom-5 left-6 right-6">
            <View className="flex-row items-center mb-1">
              <View className="bg-black/45 border border-white/10 rounded px-2 py-0.5 flex-row items-center">
                <Ionicons name="star" size={12} color="#ff8e26" className="mr-1" />
                <Text className="text-white text-[10px] font-black pl-1">
                  {restaurant.rating.toFixed(1)}
                </Text>
              </View>
            </View>
            
            <Text className="text-white text-2xl font-black mb-1 drop-shadow-md">
              {restaurant.name}
            </Text>
            
            <Text className="text-gray-300 text-xs leading-4" numberOfLines={2}>
              {restaurant.description}
            </Text>
          </View>
        </View>

        {/* Store Logistics Block */}
        <View className="p-6 bg-[#121820] border-b border-white/5 flex-row justify-between items-center">
          <View className="flex-1">
            <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1">STREET ADDRESS</Text>
            <Text className="text-white text-xs font-semibold" numberOfLines={1}>
              📍 {restaurant.address}
            </Text>
          </View>
          
          <View className="pl-4 items-end border-l border-white/10">
            <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1">HOURS TODAY</Text>
            <Text className="text-green-400 text-xs font-black">
              🟢 {restaurant.openingHours.open} - {restaurant.openingHours.close}
            </Text>
          </View>
        </View>

        {/* Menu category sliding tabs */}
        <View className="py-4 border-b border-white/5">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24 }}
          >
            {menuCategories.map((name) => {
              const tabId = name === "All Items" ? "all" : name;
              const isActive = activeCategory === tabId;
              return (
                <Pressable
                  key={name}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setActiveCategory(tabId);
                  }}
                  className={`mr-3 py-2.5 px-4 rounded-xl border ${
                    isActive 
                      ? "bg-[#ff5a36] border-[#ff5a36]" 
                      : "bg-[#121820] border-white/5"
                  }`}
                  style={({ pressed }) => ({
                    transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
                  })}
                >
                  <Text className={`text-xs font-extrabold ${isActive ? "text-white" : "text-gray-300"}`}>
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Menu listing list */}
        <View className="px-6 pt-5 pb-32">
          <Text className="text-white font-extrabold text-lg mb-4">Store Menu</Text>
          
          {filteredMenu.length > 0 ? (
            filteredMenu.map((item) => (
              <MenuItemRow 
                key={item._id}
                item={item}
                onAddPress={handleItemAdd}
              />
            ))
          ) : (
            <View className="items-center py-12">
              <Ionicons name="pizza-outline" size={48} color="#4f5d7e" className="mb-3" />
              <Text className="text-gray-400 font-bold">No dishes in this category.</Text>
            </View>
          )}
        </View>

      </ScrollView>

      {/* Floating Cart bar preview (Only visible when items are added) */}
      {restaurantCartCount > 0 && (
        <View className="absolute bottom-6 left-6 right-6 z-15">
          <Pressable 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/(app)/(cart)");
            }}
            className="bg-[#ff5a36] hover:bg-[#ff8e26] rounded-2xl p-4 flex-row justify-between items-center shadow-lg"
            style={({ pressed }) => ({
              transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
            })}
          >
            <View className="flex-row items-center">
              <View className="bg-black/25 w-7 h-7 rounded-full justify-center items-center mr-3">
                <Text className="text-white font-black text-xs">{restaurantCartCount}</Text>
              </View>
              <Text className="text-white font-black text-sm">View shopping cart</Text>
            </View>

            <View className="flex-row items-center">
              <Text className="text-white font-black text-sm mr-1">Proceed</Text>
              <Ionicons name="chevron-forward" size={16} color="white" />
            </View>
          </Pressable>
        </View>
      )}

    </View>
  );
}
