import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, ScrollView, ActivityIndicator, Image, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { getRestaurantDetail, listRestaurants } from "@/services/restaurant.service";
import { useCart } from "@/contexts/cart-context";
import { MenuItem, AddOn } from "@instant_foodiev1/shared";

export default function ItemDetailScreen() {
  const { id, restaurantId } = useLocalSearchParams<{ id: string; restaurantId?: string }>();
  const router = useRouter();
  const { addToCart, restaurantId: cartRestId } = useCart();

  const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
  const [restaurantName, setRestaurantName] = useState<string>("");
  const [restaurantLogo, setRestaurantLogo] = useState<string>("");
  
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedAddOns, setSelectedAddOns] = useState<AddOn[]>([]);
  useEffect(() => {
    async function loadItemData() {
      const itemId = id || "";
      if (!itemId) return;
      try {
        let foundItem: MenuItem | null = null;
        let pName = "Partner Diner";
        let pLogo = "";

        if (restaurantId) {
          try {
            const detail = await getRestaurantDetail(restaurantId);
            const matched = detail.menu.find((m) => m._id === itemId);
            if (matched) {
              foundItem = matched;
              pName = detail.name;
              pLogo = detail.logo || "";
            }
          } catch (err) {
            console.error("Failed to load restaurant details for restaurantId", restaurantId, err);
          }
        }

        // Fallback: search all restaurants dynamically
        if (!foundItem) {
          const list = await listRestaurants();
          for (const rest of list) {
            try {
              const detail = await getRestaurantDetail(rest._id);
              const matched = detail.menu.find((m) => m._id === itemId);
              if (matched) {
                foundItem = matched;
                pName = detail.name;
                pLogo = detail.logo || "";
                break;
              }
            } catch (err) {
              // ignore and try next
            }
          }
        }
        
        if (foundItem) {
          setMenuItem(foundItem);
          setRestaurantName(pName);
          setRestaurantLogo(pLogo);
        }
      } catch (e) {
        console.error("Failed to load dish details", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadItemData();
  }, [id, restaurantId]);
  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleAddOnChange = useCallback((addon: AddOn) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedAddOns((prev) => {
      const alreadyChecked = prev.some((a) => a.name === addon.name);
      if (alreadyChecked) {
        return prev.filter((a) => a.name !== addon.name);
      } else {
        return [...prev, addon];
      }
    });
  }, []);

  const handlePlus = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setQuantity((prev) => {
      if (prev >= 10) {
        Alert.alert("Limit Reached", "You can select a maximum of 10 items of the same dish.");
        return 10;
      }
      return prev + 1;
    });
  }, []);

  const handleMinus = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  }, []);

  // Real-time calculations of customized totals
  const singleItemPrice = useMemo(() => {
    if (!menuItem) return 0;
    const base = menuItem.discountPrice || menuItem.price;
    const extras = selectedAddOns.reduce((acc, current) => acc + current.price, 0);
    return base + extras;
  }, [menuItem, selectedAddOns]);

  const calculatedTotal = useMemo(() => {
    return singleItemPrice * quantity;
  }, [singleItemPrice, quantity]);

  const handleAddToCart = useCallback(() => {
    if (!menuItem) return;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart(menuItem, quantity, selectedAddOns, {
      _id: menuItem.restaurantId,
      name: restaurantName,
      logo: restaurantLogo
    });

    // Go back to storefront
    router.back();
  }, [menuItem, quantity, selectedAddOns, restaurantName, restaurantLogo, addToCart, router]);

  if (isLoading || !menuItem) {
    return (
      <View className="flex-1 bg-[#0b0c10] justify-center items-center">
        <ActivityIndicator color="#ff5a36" size="large" />
      </View>
    );
  }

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
        {/* Cover image */}
        <View className="h-72 w-full relative">
          <Image 
            source={{ uri: menuItem.image }}
            className="w-full h-full"
            resizeMode="cover"
          />
          <View className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-black/20 to-transparent bg-[#0b0c10]/20" />
        </View>

        {/* Core Details */}
        <View className="p-6">
          <View className="flex-row items-center mb-2 space-x-2">
            <View className={`w-4 h-4 border ${menuItem.isVeg ? "border-green-500" : "border-red-500"} p-[2.5px] justify-center items-center mr-2`}>
              <View className={`w-2 h-2 rounded-full ${menuItem.isVeg ? "bg-green-500" : "bg-red-500"}`} />
            </View>
            <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider">{restaurantName}</Text>
          </View>

          <Text className="text-white text-2xl font-black mb-2">{menuItem.name}</Text>
          <Text className="text-gray-400 text-sm leading-6 mb-6">{menuItem.description}</Text>

          {/* Add-ons list options wrapper */}
          {menuItem.addOns && menuItem.addOns.length > 0 ? (
            <View className="mb-6">
              <Text className="text-white font-extrabold text-base mb-4">Customize Dish</Text>
              
              <View className="bg-[#121820] border border-white/5 rounded-3xl p-4 space-y-4">
                {menuItem.addOns.map((addon) => {
                  const isChecked = selectedAddOns.some((a) => a.name === addon.name);
                  return (
                    <Pressable
                      key={addon.name}
                      onPress={() => handleAddOnChange(addon)}
                      className="flex-row items-center justify-between py-2 mt-1 mb-1"
                    >
                      <View className="flex-row items-center">
                        <View className={`w-5 h-5 rounded border items-center justify-center mr-3 ${isChecked ? "bg-[#ff5a36] border-[#ff5a36]" : "border-white/20 bg-[#1f2833]"}`}>
                          {isChecked && <Ionicons name="checkmark" size={14} color="white" />}
                        </View>
                        <Text className="text-gray-300 font-semibold text-sm">{addon.name}</Text>
                      </View>
                      
                      <Text className="text-[#ff8e26] font-bold text-sm">+${addon.price.toFixed(2)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Quantity logs row */}
          <View className="flex-row justify-between items-center py-6 border-t border-white/5 mb-24">
            <View>
              <Text className="text-white font-extrabold text-base">Select Quantity</Text>
              <Text className="text-gray-400 text-xs mt-1">Adjust portion counts</Text>
            </View>

            <View className="flex-row items-center border border-white/10 bg-[#121820] rounded-2xl px-4 py-2.5 space-x-6">
              <Pressable 
                onPress={handleMinus}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                className="p-1"
              >
                <Ionicons name="remove" size={20} color="white" />
              </Pressable>
              
              <Text className="text-white font-black text-lg pl-3 pr-3">
                {quantity}
              </Text>
              
              <Pressable 
                onPress={handlePlus}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                className="p-1"
              >
                <Ionicons name="add" size={20} color="white" />
              </Pressable>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Floating Add to Cart bar */}
      <View className="absolute bottom-6 left-6 right-6 z-15">
        <Pressable 
          onPress={handleAddToCart}
          className="bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36] rounded-2xl p-4.5 flex-row justify-between items-center shadow-lg"
          style={({ pressed }) => ({
            transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }],
            opacity: pressed ? 0.95 : 1
          })}
        >
          <View>
            <Text className="text-white/80 text-[10px] font-bold">TOTAL PRICE</Text>
            <Text className="text-white font-black text-lg">${calculatedTotal.toFixed(2)}</Text>
          </View>

          <View className="flex-row items-center bg-black/25 px-4 py-2.5 rounded-xl border border-white/10">
            <Ionicons name="cart" size={16} color="white" className="mr-2" />
            <Text className="text-white font-extrabold text-sm pl-1">Add to Cart</Text>
          </View>
        </Pressable>
      </View>

    </View>
  );
}
