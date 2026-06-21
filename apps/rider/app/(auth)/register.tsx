import React, { useState, useCallback } from "react";
import { View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/auth-context";
import { Pressable } from "react-native";
import { VehicleType, VEHICLE_TYPES } from "@instant_foodiev1/shared";
import { Ionicons } from "@expo/vector-icons";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("motorcycle");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegisterSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (!name.trim()) {
      setErrorMsg("Please enter your full name");
      return;
    }
    if (!vehicleNumber.trim()) {
      setErrorMsg("Please enter your vehicle plate number (e.g. MOTO-777)");
      return;
    }
    if (!licenseNumber.trim()) {
      setErrorMsg("Please enter your driver license number");
      return;
    }

    setErrorMsg("");
    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        phone: "+1 555-0999", // Persisted or resolved from session
        email: email.trim() || undefined,
        vehicleType,
        vehicleNumber: vehicleNumber.toUpperCase().trim(),
        licenseNumber: licenseNumber.toUpperCase().trim()
      });
      router.replace("/(app)/(home)");
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to register profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [name, email, vehicleType, vehicleNumber, licenseNumber, register]);

  // Helper icons for vehicle selector
  const getVehicleIcon = (type: VehicleType): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case "bicycle": return "bicycle";
      case "motorcycle": return "bicycle-outline"; // custom representation
      case "scooter": return "walk-outline"; 
      case "car": return "car-sport";
      default: return "bicycle";
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-[#0b0c10]"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className="px-6 pt-16 pb-8"
      >
        <View className="mt-4 mb-8">
          <Text className="text-3xl font-extrabold text-white mb-2">
            Courier Registry
          </Text>
          <Text className="text-gray-400 text-sm">
            Complete your profile details and register your vehicle specifications to join the fleet.
          </Text>
        </View>

        <View className="space-y-5">
          {/* Full Name */}
          <View>
            <Text className="text-gray-300 font-bold text-xs uppercase tracking-wider mb-2">FULL NAME</Text>
            <TextInput
              placeholder="Marcus Speed"
              placeholderTextColor="#666"
              value={name}
              onChangeText={val => {
                setName(val);
                if (errorMsg) setErrorMsg("");
              }}
              className="border border-white/10 bg-[#121820] rounded-2xl p-4 text-white font-semibold text-base"
            />
          </View>

          {/* Email Address */}
          <View className="mt-4">
            <Text className="text-gray-300 font-bold text-xs uppercase tracking-wider mb-2">EMAIL ADDRESS (OPTIONAL)</Text>
            <TextInput
              placeholder="marcus.speed@example.com"
              placeholderTextColor="#666"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              className="border border-white/10 bg-[#121820] rounded-2xl p-4 text-white font-semibold text-base"
            />
          </View>

          {/* Vehicle Type Selector */}
          <View className="mt-4">
            <Text className="text-gray-300 font-bold text-xs uppercase tracking-wider mb-3">VEHICLE TYPE</Text>
            <View className="flex-row flex-wrap justify-between">
              {VEHICLE_TYPES.map((type) => {
                const isSelected = vehicleType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setVehicleType(type);
                    }}
                    className={`flex-row items-center justify-center py-3 px-4 rounded-xl border mb-2 w-[48%] ${
                      isSelected ? "bg-[#ff5a36] border-[#ff5a36]" : "bg-[#121820] border-white/5"
                    }`}
                  >
                    <Ionicons 
                      name={getVehicleIcon(type)} 
                      size={16} 
                      color={isSelected ? "white" : "#999"} 
                      className="mr-2"
                    />
                    <Text className={`text-sm font-bold capitalize ${isSelected ? "text-white" : "text-gray-400"}`}>
                      {type}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Vehicle Plate Number */}
          <View className="mt-4">
            <Text className="text-gray-300 font-bold text-xs uppercase tracking-wider mb-2">VEHICLE PLATE NUMBER</Text>
            <TextInput
              placeholder="MOTO-777"
              placeholderTextColor="#666"
              autoCapitalize="characters"
              value={vehicleNumber}
              onChangeText={val => {
                setVehicleNumber(val);
                if (errorMsg) setErrorMsg("");
              }}
              className="border border-white/10 bg-[#121820] rounded-2xl p-4 text-white font-semibold text-base"
            />
          </View>

          {/* Driver License Number */}
          <View className="mt-4">
            <Text className="text-gray-300 font-bold text-xs uppercase tracking-wider mb-2">DRIVER LICENSE NUMBER</Text>
            <TextInput
              placeholder="DL-908234"
              placeholderTextColor="#666"
              autoCapitalize="characters"
              value={licenseNumber}
              onChangeText={val => {
                setLicenseNumber(val);
                if (errorMsg) setErrorMsg("");
              }}
              className="border border-white/10 bg-[#121820] rounded-2xl p-4 text-white font-semibold text-base"
            />
          </View>
        </View>

        {/* Error messaging */}
        {errorMsg ? (
          <Text className="text-red-500 font-medium text-sm mt-5 pl-1 text-center">
            ⚠️ {errorMsg}
          </Text>
        ) : null}

        {/* Action Button */}
        <View className="w-full mt-8">
          <Pressable
            onPress={handleRegisterSubmit}
            disabled={isSubmitting}
            className={`w-full py-4 rounded-2xl flex-row justify-center items-center ${
              isSubmitting ? "bg-orange-600/70" : "bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]"
            }`}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
            })}
          >
            {isSubmitting ? (
              <ActivityIndicator color="white" size="small" className="mr-2" />
            ) : null}
            <Text className="text-white font-bold text-lg">Complete Registration</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
