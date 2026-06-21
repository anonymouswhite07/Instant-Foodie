import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "@/contexts/location-context";
import { addAddress, deleteAddress } from "@/services/user.service";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import { Address } from "@instant_foodiev1/shared";

export default function AddressesScreen() {
  const { user, refreshProfile } = useAuth();
  const { activeAddress, selectActiveAddress } = useLocation();

  const [isLoading, setIsLoading] = useState(false);
  
  // New Address Form States
  const [name, setName] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, []);

  const handleSelect = useCallback((address: Address) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    selectActiveAddress(address);
    Alert.alert("Delivery Target Changed", `Now shipping active orders to your "${address.label}" coordinate.`);
  }, [selectActiveAddress]);

  const handleDelete = useCallback(async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Delete Saved Location?",
      "Are you sure you want to discard this address from your profile catalog?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              await deleteAddress(id);
              await refreshProfile();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (e) {
              Alert.alert("Deletion Failed", "Failed to discard address.");
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  }, [refreshProfile]);

  const handleCreate = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!name.trim() || !addressLine.trim() || !city.trim() || !zipCode.trim()) {
      Alert.alert("Missing Fields", "Please complete all fields to catalog your coordinates address.");
      return;
    }

    setIsAdding(true);
    const newAddressInput = {
      label: name.trim(),
      address: `${addressLine.trim()}, ${city.trim()} ${zipCode.trim()}`,
      lat: 34.0522 + (Math.random() - 0.5) * 0.01, // Simulate nearby coordinate
      lng: -118.2437 + (Math.random() - 0.5) * 0.01
    };

    try {
      await addAddress(newAddressInput);
      await refreshProfile();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Clear form
      setName("");
      setAddressLine("");
      setCity("");
      setZipCode("");
      
      Alert.alert("Success", `"${newAddressInput.label}" geolocated and cataloged!`);
    } catch (e) {
      Alert.alert("Creation Failed", "Failed to save address coordinates.");
    } finally {
      setIsAdding(false);
    }
  }, [name, addressLine, city, zipCode, refreshProfile]);

  const addressList = user?.addresses || [];

  return (
    <View className="flex-1 bg-[#0b0c10]">
      {/* Header */}
      <View className="pt-14 pb-4 px-6 bg-[#121820] border-b border-white/5 flex-row items-center">
        <Pressable 
          onPress={handleBack}
          className="w-10 h-10 rounded-2xl bg-white/5 justify-center items-center mr-4"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
        </Pressable>
        
        <Text className="text-white font-black text-lg">Saved Locations</Text>
      </View>

      <ScrollView className="px-6 pt-5" showsVerticalScrollIndicator={false}>
        
        {/* Listings section */}
        <View className="mb-6">
          <Text className="text-white font-extrabold text-sm mb-3">Address Book Catalog</Text>

          {isLoading ? (
            <ActivityIndicator color="#ff5a36" size="small" className="my-6" />
          ) : addressList.length > 0 ? (
            addressList.map((addr) => {
              const isTarget = activeAddress?._id === addr._id;
              const hasLabel = addr.label || "Address";
              return (
                <Pressable
                  key={addr._id || Math.random().toString()}
                  onPress={() => handleSelect(addr)}
                  className={`border p-4.5 rounded-3xl mb-3 flex-row items-center justify-between ${
                    isTarget ? "bg-[#ff5a36]/10 border-[#ff5a36]" : "bg-[#121820] border-white/5"
                  }`}
                  style={({ pressed }) => ({
                    transform: pressed ? [{ scale: 0.99 }] : [{ scale: 1 }]
                  })}
                >
                  <View className="flex-row items-start flex-1 pr-4">
                    <Ionicons 
                      name={hasLabel.toLowerCase() === "home" ? "home" : hasLabel.toLowerCase() === "work" ? "briefcase" : "location"} 
                      size={18} 
                      color={isTarget ? "#ff5a36" : "#8f9cae"} 
                      className="mr-3 mt-0.5" 
                    />
                    
                    <View className="flex-grow">
                      <Text className="text-white font-bold text-sm mb-1">{hasLabel}</Text>
                      <Text className="text-gray-400 text-xs leading-4">{addr.address}</Text>
                    </View>
                  </View>

                  {/* Options */}
                  <View className="flex-row items-center space-x-2">
                    {isTarget && (
                      <View className="bg-[#ff5a36] w-5 h-5 rounded-full items-center justify-center mr-2">
                        <Ionicons name="checkmark" size={12} color="white" />
                      </View>
                    )}
                    
                    <Pressable
                      onPress={() => handleDelete(addr._id || "")}
                      className="bg-red-500/10 w-8 h-8 rounded-xl items-center justify-center border border-red-500/10 ml-2"
                      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                    >
                      <Ionicons name="trash-outline" size={14} color="#ef4444" />
                    </Pressable>
                  </View>

                </Pressable>
              );
            })
          ) : (
            <View className="items-center py-6 justify-center bg-[#121820] p-4 rounded-3xl border border-white/5">
              <Ionicons name="map-outline" size={32} color="#4f5d7e" className="mb-2" />
              <Text className="text-gray-400 font-bold text-xs">No address coordinates configured.</Text>
            </View>
          )}
        </View>

        {/* Add Address Form block */}
        <View className="bg-[#121820] border border-white/5 p-5 rounded-3xl mb-32">
          <Text className="text-white font-black text-sm mb-4">Add New Location</Text>

          <View className="space-y-4">
            
            {/* Input 1: Label name */}
            <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">LOCATION LABEL</Text>
            <TextInput
              placeholder="e.g. Home, Work, Gym"
              placeholderTextColor="#5f6d7e"
              value={name}
              onChangeText={setName}
              className="border border-white/10 bg-[#1f2833] rounded-xl p-3 text-white text-sm font-semibold mb-3 h-11"
            />

            {/* Input 2: Address line */}
            <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">STREET ADDRESS LINE</Text>
            <TextInput
              placeholder="123 Gourmet Boulevard, Apt 4B"
              placeholderTextColor="#5f6d7e"
              value={addressLine}
              onChangeText={setAddressLine}
              className="border border-white/10 bg-[#1f2833] rounded-xl p-3 text-white text-sm font-semibold mb-3 h-11"
            />

            {/* Row inputs: City & Zip */}
            <View className="flex-row space-x-3 mb-4">
              <View className="flex-1 mr-2">
                <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">CITY</Text>
                <TextInput
                  placeholder="Foodville"
                  placeholderTextColor="#5f6d7e"
                  value={city}
                  onChangeText={setCity}
                  className="border border-white/10 bg-[#1f2833] rounded-xl p-3 text-white text-sm font-semibold h-11"
                />
              </View>

              <View className="flex-grow">
                <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">ZIP CODE</Text>
                <TextInput
                  keyboardType="numeric"
                  placeholder="90210"
                  placeholderTextColor="#5f6d7e"
                  value={zipCode}
                  onChangeText={setZipCode}
                  className="border border-white/10 bg-[#1f2833] rounded-xl p-3 text-white text-sm font-semibold h-11"
                />
              </View>
            </View>

            {/* Create submit CTA button */}
            <Pressable
              disabled={isAdding}
              onPress={handleCreate}
              className="w-full py-3.5 bg-[#ff5a36] hover:bg-[#ff8e26] rounded-xl flex-row justify-center items-center shadow mt-6"
              style={({ pressed }) => ({
                opacity: pressed || isAdding ? 0.95 : 1,
                transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
              })}
            >
              {isAdding && <ActivityIndicator color="white" size="small" className="mr-2" />}
              <Text className="text-white font-black text-xs uppercase tracking-wider">Geolocate & Catalog</Text>
            </Pressable>

          </View>
        </View>

      </ScrollView>
    </View>
  );
}
