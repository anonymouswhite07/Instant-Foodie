import React, { useState, useCallback } from "react";
import { View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/auth-context";

export default function LoginScreen() {
  const { login, emailLogin, googleAuthLogin } = useAuth();
  const [activeTab, setActiveTab] = useState<"phone" | "email">("phone");
  
  // Phone form states
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  
  // Email form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handlePhoneSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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

  const handleEmailSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!email || !password) {
      setErrorMsg("Please fill in all email and password fields");
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg("Please enter a valid email address");
      return;
    }
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const success = await emailLogin(email, password);
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/(app)/(home)");
      } else {
        setErrorMsg("Invalid email or password combination");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Email login failed. Connection rejected.");
    } finally {
      setIsSubmitting(false);
    }
  }, [email, password, emailLogin]);

  const handleGoogleSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      // Simulate Google Sign-In flow for sandbox/local dev environment simplicity.
      // In standalone builds, this receives the native idToken from GoogleCredential/Signin.
      const simulatedToken = "713020417163-vem2s6llggihnog6b0kd2d3i5m7t30fa.apps.googleusercontent.com";
      const success = await googleAuthLogin(simulatedToken);
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/(app)/(home)");
      } else {
        setErrorMsg("Failed to authorize Google credentials with backend");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Google Sign-In connection failed.");
    } finally {
      setIsSubmitting(false);
    }
  }, [googleAuthLogin]);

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
          <View className="mt-4">
            {/* Header */}
            <Text className="text-3xl font-extrabold text-white mb-2">
              Welcome to <Text className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">Instant Foodie</Text>
            </Text>
            <Text className="text-gray-400 text-sm mb-8">
              Sign in to explore local culinary delights and get lightning-fast delivery to your door.
            </Text>

            {/* Premium Auth Tabs */}
            <View className="flex-row bg-[#1f2833]/40 border border-white/5 rounded-2xl p-1.5 mb-8">
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveTab("phone");
                  setErrorMsg("");
                }}
                className={`flex-1 py-3.5 rounded-xl flex-row justify-center items-center ${
                  activeTab === "phone" ? "bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]" : ""
                }`}
              >
                <Text className={`font-bold text-sm ${activeTab === "phone" ? "text-white" : "text-gray-400"}`}>Phone OTP</Text>
              </Pressable>
              
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveTab("email");
                  setErrorMsg("");
                }}
                className={`flex-1 py-3.5 rounded-xl flex-row justify-center items-center ${
                  activeTab === "email" ? "bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]" : ""
                }`}
              >
                <Text className={`font-bold text-sm ${activeTab === "email" ? "text-white" : "text-gray-400"}`}>Email Account</Text>
              </Pressable>
            </View>

            {/* Error prompt */}
            {errorMsg ? (
              <View className="bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 mb-6">
                <Text className="text-red-400 font-semibold text-xs">⚠️ {errorMsg}</Text>
              </View>
            ) : null}

            {/* TAB 1: PHONE NUMBER */}
            {activeTab === "phone" && (
              <View className="space-y-4">
                <Text className="text-gray-300 font-semibold text-xs tracking-wider uppercase">MOBILE PHONE NUMBER</Text>
                
                <View className="flex-row items-center border border-white/10 bg-[#1f2833] rounded-2xl p-4 mt-2">
                  <Pressable 
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setCountryCode(prev => prev === "+1" ? "+91" : "+1");
                    }}
                    className="flex-row items-center mr-3 border-r border-white/10 pr-3"
                  >
                    <Text className="text-white font-bold text-base mr-1">{countryCode}</Text>
                    <Text className="text-gray-400 text-xs">▼</Text>
                  </Pressable>

                  <TextInput
                    value={phone}
                    onChangeText={(val) => {
                      setPhone(val);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="555 123 4567"
                    placeholderTextColor="#4a5568"
                    keyboardType="phone-pad"
                    className="flex-1 text-white text-base py-0"
                  />
                </View>

                {/* Developer Bypass Alert */}
                <View className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mt-6">
                  <Text className="text-[#ff8e26] font-bold text-xs mb-1">💡 DEV MODE BYPASS ACTIVE</Text>
                  <Text className="text-orange-300/80 text-[11px] leading-4">
                    You can input any number. Enter <Text className="text-white font-bold">123456</Text> on the verification screen to proceed.
                  </Text>
                </View>
              </View>
            )}

            {/* TAB 2: EMAIL LOGIN */}
            {activeTab === "email" && (
              <View className="space-y-4">
                <View className="space-y-2">
                  <Text className="text-gray-300 font-semibold text-xs tracking-wider uppercase">EMAIL ADDRESS</Text>
                  <View className="border border-white/10 bg-[#1f2833] rounded-2xl p-4 mt-2">
                    <TextInput
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="alex.smith@example.com"
                      placeholderTextColor="#4a5568"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      className="text-white text-base py-0"
                    />
                  </View>
                </View>

                <View className="space-y-2 mt-4">
                  <Text className="text-gray-300 font-semibold text-xs tracking-wider uppercase">PASSWORD</Text>
                  <View className="border border-white/10 bg-[#1f2833] rounded-2xl p-4 mt-2">
                    <TextInput
                      value={password}
                      onChangeText={(val) => {
                        setPassword(val);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="••••••••"
                      placeholderTextColor="#4a5568"
                      secureTextEntry
                      autoCapitalize="none"
                      className="text-white text-base py-0"
                    />
                  </View>
                </View>

                {/* Direct register account navigation link */}
                <View className="flex-row justify-center mt-6">
                  <Text className="text-gray-400 text-xs font-semibold">New to Instant Foodie? </Text>
                  <Pressable onPress={() => router.push("/(auth)/signup")}>
                    <Text className="text-[#ff5a36] text-xs font-bold underline">Create an account</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* Bottom Action Section */}
          <View className="w-full mt-8 space-y-4">
            {/* CTA Main Button */}
            <Pressable 
              onPress={activeTab === "phone" ? handlePhoneSubmit : handleEmailSubmit}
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
              <Text className="text-white font-bold text-base">
                {activeTab === "phone" ? "Send Verification Code" : "Sign In with Password"}
              </Text>
            </Pressable>

            {/* Separator */}
            <View className="flex-row items-center my-4">
              <View className="flex-grow h-[1px] bg-white/10" />
              <Text className="text-gray-500 text-xs px-4 font-bold uppercase tracking-widest">or continue with</Text>
              <View className="flex-grow h-[1px] bg-white/10" />
            </View>

            {/* Google Branded Button */}
            <Pressable
              onPress={handleGoogleSubmit}
              disabled={isSubmitting}
              className="w-full py-4 bg-white rounded-2xl flex-row justify-center items-center"
              style={({ pressed }) => ({
                opacity: pressed ? 0.95 : 1,
                transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }]
              })}
            >
              {/* Simple inline SVG-like Google Logo layout */}
              <View className="mr-3 w-5 h-5 flex-row justify-center items-center bg-[#f1f1f1] rounded-full border border-white">
                <Text className="text-[#4285F4] font-extrabold text-[13px]">G</Text>
              </View>
              <Text className="text-[#1f2833] font-extrabold text-base">Sign In with Google</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
