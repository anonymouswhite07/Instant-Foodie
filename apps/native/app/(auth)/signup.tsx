import React, { useState, useCallback } from "react";
import { View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/auth-context";

export default function SignUpScreen() {
  const { emailRegister } = useAuth();
  
  // Registration form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegisterSubmit = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Validations
    if (!name || !email || !password) {
      setErrorMsg("Please fill in all registration fields");
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg("Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long");
      return;
    }
    
    setErrorMsg("");
    setIsSubmitting(true);
    
    try {
      const success = await emailRegister(name, email, password);
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/(app)/(home)");
      } else {
        setErrorMsg("Registration failed. Please check your credentials.");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to create account. Email may already be registered.");
    } finally {
      setIsSubmitting(false);
    }
  }, [name, email, password, emailRegister]);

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
              Create <Text className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">Account</Text>
            </Text>
            <Text className="text-gray-400 text-sm mb-8">
              Sign up today to access professional gourmet food delivery, wallet top-ups, and promo validations.
            </Text>

            {/* Error prompt */}
            {errorMsg ? (
              <View className="bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 mb-6">
                <Text className="text-red-400 font-semibold text-xs">⚠️ {errorMsg}</Text>
              </View>
            ) : null}

            {/* FORM FIELDS */}
            <View className="space-y-4">
              <View className="space-y-2">
                <Text className="text-gray-300 font-semibold text-xs tracking-wider uppercase">FULL NAME</Text>
                <View className="border border-white/10 bg-[#1f2833] rounded-2xl p-4 mt-2">
                  <TextInput
                    value={name}
                    onChangeText={(val) => {
                      setName(val);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="Alex Smith"
                    placeholderTextColor="#4a5568"
                    className="text-white text-base py-0"
                  />
                </View>
              </View>

              <View className="space-y-2 mt-4">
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
                <Text className="text-gray-300 font-semibold text-xs tracking-wider uppercase">PASSWORD (MIN 6 CHARS)</Text>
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

              {/* Direct login account navigation link */}
              <View className="flex-row justify-center mt-6">
                <Text className="text-gray-400 text-xs font-semibold">Already have an account? </Text>
                <Pressable onPress={() => router.replace("/(auth)/login")}>
                  <Text className="text-[#ff5a36] text-xs font-bold underline">Sign In</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Bottom Action Section */}
          <View className="w-full mt-8">
            {/* CTA Main Button */}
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
              <Text className="text-white font-bold text-base">Register & Get Cooking</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
