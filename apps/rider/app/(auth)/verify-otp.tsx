import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/auth-context";
import { Pressable } from "react-native";

export default function VerifyOtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { verifyOtpCode, login } = useAuth();
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Timer States
  const [resendTimer, setResendTimer] = useState(30);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleResendCode = useCallback(async () => {
    if (resendTimer > 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setResendTimer(30);
    setErrorMsg("");
    setCode("");
    try {
      if (phone) {
        await login(phone);
      }
    } catch (e: any) {
      setErrorMsg("Failed to resend code. Try again later.");
    }
  }, [resendTimer, phone, login]);

  const handleCodeSubmit = useCallback(async (currentCode: string) => {
    if (currentCode.length !== 6) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsVerifying(true);
    setErrorMsg("");

    try {
      const res = await verifyOtpCode(phone || "", currentCode);
      if (res.registered) {
        router.replace("/(app)/(home)");
      } else {
        router.replace("/(auth)/register");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Invalid passcode. Enter '123456' to bypass.");
      setCode("");
    } finally {
      setIsVerifying(false);
    }
  }, [phone, verifyOtpCode]);

  const handleCodeChange = (val: string) => {
    const sanitized = val.replace(/\D/g, "").slice(0, 6);
    setCode(sanitized);
    if (errorMsg) setErrorMsg("");
    
    if (sanitized.length === 6) {
      handleCodeSubmit(sanitized);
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
      >
        <View className="flex-grow justify-between px-6 pt-16 pb-8">
          <View className="mt-8">
            {/* Header */}
            <Text className="text-3xl font-extrabold text-white mb-2">
              Verify Phone
            </Text>
            <Text className="text-gray-400 text-sm mb-12">
              We sent a 6-digit SMS verification code to <Text className="text-white font-bold">{phone}</Text>.
            </Text>

            {/* Core OTP Display Elements */}
            <View className="items-center">
              {/* Visual Slots */}
              <View className="flex-row justify-between w-full max-w-[320px] mb-6">
                {[...Array(6)].map((_, idx) => {
                  const digit = code[idx] || "";
                  return (
                    <View 
                      key={idx}
                      className={`w-12 h-14 rounded-xl border justify-center items-center bg-[#121820] ${
                        digit ? "border-[#ff5a36]" : "border-white/10"
                      }`}
                    >
                      <Text className="text-white text-2xl font-bold">
                        {digit}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Invisible TextInput overlapping slots for bulletproof OS keyboards */}
              <TextInput
                keyboardType="number-pad"
                maxLength={6}
                value={code}
                onChangeText={handleCodeChange}
                className="absolute w-full h-14 opacity-0"
                autoFocus
              />

              {/* Resend Helper logs */}
              <View className="flex-row items-center mt-6">
                <Text className="text-gray-400 text-sm">Didn't receive the code? </Text>
                {resendTimer > 0 ? (
                  <Text className="text-[#ff8e26] font-bold text-sm">
                    Resend in {resendTimer}s
                  </Text>
                ) : (
                  <Pressable onPress={handleResendCode}>
                    <Text className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] font-bold text-sm underline">
                      Resend Code
                    </Text>
                  </Pressable>
                )}
              </View>

              {/* Error alerts */}
              {errorMsg ? (
                <Text className="text-red-500 font-medium text-sm mt-8 pl-1 text-center">
                  ⚠️ {errorMsg}
                </Text>
              ) : null}

              {/* Spinner */}
              {isVerifying && (
                <View className="flex-row items-center mt-8">
                  <ActivityIndicator color="#ff5a36" size="small" className="mr-2" />
                  <Text className="text-gray-400 font-medium text-sm">Authorizing secure session...</Text>
                </View>
              )}
            </View>
          </View>

          {/* Back Link */}
          <View className="w-full items-center">
            <Pressable 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.back();
              }}
              className="py-4"
            >
              <Text className="text-gray-400 text-base font-semibold">Change Phone Number</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
