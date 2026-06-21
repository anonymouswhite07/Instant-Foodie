import React, { useState, useCallback } from "react";
import { View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/auth-context";
import { Pressable } from "react-native";

export default function LoginScreen() {
  const { login } = useAuth();
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handlePhoneSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Quick sanitization and check
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 8) {
      setErrorMsg("Please enter a valid phone number (at least 8 digits)");
      return;
    }
    setErrorMsg("");
    setIsSubmitting(true);
    
    const fullPhoneNumber = `${countryCode}${digitsOnly}`;
    
    try {
      const res = await login(fullPhoneNumber);
      if (res.success) {
        router.push({
          pathname: "/(auth)/verify-otp",
          params: { phone: fullPhoneNumber }
        });
      } else {
        setErrorMsg(res.message || "Failed to trigger OTP. Please try again.");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Network error. Connection failed.");
    } finally {
      setIsSubmitting(false);
    }
  }, [phone, countryCode, login]);

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-[#0b0c10]"
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-grow justify-between px-6 pt-16 pb-8">
          <View className="mt-8">
            {/* Header */}
            <Text className="text-3xl font-extrabold text-white mb-2">
              Welcome to <Text className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">Instant Rider</Text>
            </Text>
            <Text className="text-gray-400 text-sm mb-12">
              Enter your driver mobile number. We will send an SMS verification passcode to authorize your account.
            </Text>

            {/* Form wrapper */}
            <View className="space-y-4">
              <Text className="text-gray-300 font-semibold text-sm">MOBILE PHONE NUMBER</Text>
              
              <View className="flex-row items-center border border-white/10 bg-[#121820] rounded-2xl p-4 mt-2">
                {/* Country Picker Indicator */}
                <Pressable 
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // Quick toggle (+1 vs +91)
                    setCountryCode(prev => prev === "+1" ? "+91" : "+1");
                  }}
                  className="pr-3 border-r border-white/10"
                >
                  <Text className="text-white font-bold text-base">{countryCode} ▾</Text>
                </Pressable>

                {/* Number Input */}
                <TextInput 
                  keyboardType="phone-pad"
                  placeholder="555 0999"
                  placeholderTextColor="#666"
                  value={phone}
                  onChangeText={(val) => {
                    setPhone(val);
                    if (errorMsg) setErrorMsg("");
                  }}
                  className="flex-1 text-white pl-4 font-semibold text-lg"
                />
              </View>

              {/* Error prompt */}
              {errorMsg ? (
                <Text className="text-red-500 font-medium text-sm mt-3 pl-1">
                  ⚠️ {errorMsg}
                </Text>
              ) : null}

              {/* Developer Bypass Info Alert */}
              <View className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mt-6">
                <Text className="text-[#ff8e26] font-bold text-xs mb-1">💡 DEV MODE BYPASS ACTIVE</Text>
                <Text className="text-orange-300/80 text-[11px] leading-4">
                  You can input any simulated number. Enter <Text className="text-white font-bold">123456</Text> as the code on the verification screen to bypass.
                </Text>
              </View>
            </View>
          </View>

          {/* CTA Button */}
          <View className="w-full mt-8">
            <Pressable 
              onPress={handlePhoneSubmit}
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
              <Text className="text-white font-bold text-lg">Send Verification Code</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
