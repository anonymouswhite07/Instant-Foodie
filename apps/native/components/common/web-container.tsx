import React from "react";
import { View, Text, useWindowDimensions, Platform, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/auth-context";

interface WebContainerProps {
  children: React.ReactNode;
}

export function WebContainer({ children }: WebContainerProps) {
  const { width } = useWindowDimensions();
  const { token } = useAuth();
  const isWeb = Platform.OS === "web";

  // If not on Web or on a mobile-sized viewport, render standard full screen
  if (!isWeb || width < 1024) {
    return <View className="flex-1 bg-[#0b0c10]">{children}</View>;
  }

  // If the user IS logged in, render the app as a professional full-screen widescreen desktop web dashboard
  if (token) {
    return (
      <View className="flex-1 bg-[#07080a] min-h-screen flex-row">
        {/* Left Side Navigation / Quick Links Menu for a professional Food Delivery Web App */}
        <View className="w-64 bg-[#121820] border-r border-white/5 p-6 flex-col justify-between hidden xl:flex">
          <View className="space-y-8">
            {/* Logo */}
            <View className="flex-row items-center space-x-3">
              <View className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#ff5a36] to-[#ff8e26] justify-center items-center shadow-md">
                <Ionicons name="flash" size={20} color="white" />
              </View>
              <Text className="text-white font-black text-xl tracking-tight pl-2">
                Instant<Text className="text-[#ff5a36]">Foodie</Text>
              </Text>
            </View>

            {/* Sidebar promo card */}
            <View className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 mt-6">
              <Text className="text-[#ff8e26] font-bold text-xs mb-1">🎁 GET 20% DISCOUNT</Text>
              <Text className="text-orange-300/80 text-[11px] leading-4">
                Use coupon <Text className="text-white font-bold">FRESH20</Text> on checkout for free premium meals.
              </Text>
            </View>

            {/* Platform Badges */}
            <View className="space-y-3 pt-6">
              <Text className="text-gray-500 text-[10px] uppercase font-black tracking-widest pl-1">
                Download Apps
              </Text>
              
              <View className="flex-row items-center bg-black/30 border border-white/5 rounded-xl px-3 py-2">
                <Ionicons name="logo-apple" size={16} color="white" />
                <Text className="text-white text-xs font-semibold pl-2">App Store</Text>
              </View>

              <View className="flex-row items-center bg-black/30 border border-white/5 rounded-xl px-3 py-2">
                <Ionicons name="logo-google-playstore" size={14} color="white" />
                <Text className="text-white text-xs font-semibold pl-2">Google Play</Text>
              </View>
            </View>
          </View>

          <Text className="text-gray-600 text-[10px] font-medium">
            © 2026 Instant Foodie Inc.
          </Text>
        </View>

        {/* Main responsive widescreen body */}
        <View className="flex-1 flex-col bg-[#0b0c10] overflow-y-auto">
          {children}
        </View>
      </View>
    );
  }

  // If the user is NOT logged in (Auth screens: Login, Verify, Register)
  return (
    <View className="flex-1 flex-row min-h-screen bg-[#07080a] relative overflow-hidden justify-center items-center px-12 select-none">
      {/* Background Gradient Blurs */}
      <View 
        className="absolute w-[600px] h-[600px] rounded-full bg-[#ff5a36]/5 opacity-70"
        style={{
          top: "-15%",
          left: "-10%",
          // @ts-ignore
          filter: "blur(150px)",
        }}
      />
      <View 
        className="absolute w-[500px] h-[500px] rounded-full bg-[#ff8e26]/5 opacity-60"
        style={{
          bottom: "-10%",
          right: "-5%",
          // @ts-ignore
          filter: "blur(130px)",
        }}
      />

      {/* Main Split-Screen Container */}
      <View className="flex-row max-w-6xl w-full justify-between items-center z-10 space-x-16">
        {/* Left Pane: Branding & Features Panel */}
        <View className="flex-1 max-w-lg pr-4 space-y-6">
          {/* Logo Badge */}
          <View className="flex-row items-center space-x-3">
            <View className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#ff5a36] to-[#ff8e26] justify-center items-center shadow-lg shadow-orange-500/20">
              <Ionicons name="flash" size={28} color="white" />
            </View>
            <View className="pl-3">
              <Text className="text-white font-black text-3xl tracking-tight">
                Instant <Text className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">Foodie</Text>
              </Text>
              <Text className="text-xs text-orange-500/80 font-black tracking-widest uppercase mt-0.5">
                Food Delivery Website
              </Text>
            </View>
          </View>

          {/* Heading */}
          <Text className="text-5xl font-black text-white leading-tight tracking-tight mt-6">
            Delicious Local Meals{"\n"}
            <Text className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a36] to-[#ff8e26]">
              Delivered In Minutes
            </Text>
          </Text>

          {/* Description */}
          <Text className="text-gray-400 text-base leading-relaxed mt-4">
            Order from the finest local kitchens with real-time tracking, seamless automated dispatch, and zero hidden markups. Access our full menu and manage your deliveries online.
          </Text>

          {/* Features checkmarks list */}
          <View className="space-y-3 mt-6">
            <View className="flex-row items-center space-x-3">
              <Ionicons name="checkmark-circle" size={20} color="#ff5a36" />
              <Text className="text-gray-300 text-sm font-semibold pl-2">
                Order from local favorites & track live updates
              </Text>
            </View>
            <View className="flex-row items-center space-x-3">
              <Ionicons name="checkmark-circle" size={20} color="#ff5a36" />
              <Text className="text-gray-300 text-sm font-semibold pl-2">
                Secure checkout and express driver delivery pipeline
              </Text>
            </View>
            <View className="flex-row items-center space-x-3">
              <Ionicons name="checkmark-circle" size={20} color="#ff5a36" />
              <Text className="text-gray-300 text-sm font-semibold pl-2">
                No app installation required — order directly on web!
              </Text>
            </View>
          </View>

          {/* Download Badges (Mock app store links) */}
          <View className="flex-row space-x-4 pt-6">
            <Pressable 
              className="flex-row items-center bg-[#121820] border border-white/10 rounded-2xl px-5 py-3 hover:bg-[#1a212b] transition-all cursor-pointer mr-4"
              style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
            >
              <Ionicons name="logo-apple" size={22} color="white" />
              <View className="pl-3">
                <Text className="text-[9px] text-gray-400 uppercase font-black tracking-wider">
                  Download on the
                </Text>
                <Text className="text-white text-xs font-bold font-sans">
                  App Store
                </Text>
              </View>
            </Pressable>

            <Pressable 
              className="flex-row items-center bg-[#121820] border border-white/10 rounded-2xl px-5 py-3 hover:bg-[#1a212b] transition-all cursor-pointer"
              style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
            >
              <Ionicons name="logo-google-playstore" size={20} color="white" />
              <View className="pl-3">
                <Text className="text-[9px] text-gray-400 uppercase font-black tracking-wider">
                  Get it on
                </Text>
                <Text className="text-white text-xs font-bold font-sans">
                  Google Play
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Right Pane: Slick, Professional Card containing the login flow */}
        <View className="w-[430px] justify-center items-center">
          <View 
            className="w-full bg-[#121820] border border-white/10 rounded-[32px] overflow-hidden flex flex-col p-8 relative"
            style={{
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(255, 90, 54, 0.05)",
              minHeight: 560,
            } as any}
          >
            {/* Header indicator inside card */}
            <View className="mb-6 pb-4 border-b border-white/5 items-center">
              <View className="w-8 h-8 rounded-lg bg-[#ff5a36]/10 justify-center items-center mb-2">
                <Ionicons name="lock-closed" size={16} color="#ff5a36" />
              </View>
              <Text className="text-white font-bold text-base">Secure Portal Gateway</Text>
              <Text className="text-gray-400 text-xs mt-1">Access your Instant Foodie account</Text>
            </View>

            {/* Inner Live App viewport */}
            <View className="flex-1 w-full overflow-hidden bg-[#0b0c10] rounded-2xl">
              {children}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
