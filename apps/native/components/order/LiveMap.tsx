import React, { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type LiveMapProps = {
  restaurantCoords?: { lat: number; lng: number };
  userCoords?: { lat: number; lng: number };
  riderCoords?: { lat: number; lng: number };
  status: string;
};

export default function LiveMap({
  restaurantCoords,
  userCoords,
  riderCoords,
  status
}: LiveMapProps) {
  
  // Set up an animation progress variable to move the rider along the path (0 to 1)
  const riderProgress = useRef(new Animated.Value(0.15)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation for the rider's coordinate pin
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.8,
          duration: 1200,
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true
        })
      ])
    ).start();
  }, [pulseAnim]);

  // Adjust rider position based on the order status
  useEffect(() => {
    let targetProgress = 0.15; // default placed index
    if (status === "preparing") targetProgress = 0.35;
    else if (status === "ready") targetProgress = 0.50;
    else if (status === "picked") targetProgress = 0.75;
    else if (status === "delivered") targetProgress = 1.0;

    Animated.timing(riderProgress, {
      toValue: targetProgress,
      duration: 3500, // Smooth transition
      useNativeDriver: false
    }).start();
  }, [status, riderProgress]);

  // Coordinates mapping calculation for simulated visual positions on canvas
  // Base coordinates mapping
  const startX = 60; // Restaurant X
  const startY = 160; // Restaurant Y
  
  const endX = 280; // Home X
  const endY = 60; // Home Y

  // Helper point to draw an S-curve road
  const midX = 170;
  const midY = 130;

  // Interpolated visual values of rider position
  const riderX = riderProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [startX, midX, endX]
  });

  const riderY = riderProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [startY, midY, endY]
  });

  return (
    <View className="bg-[#121820] border border-white/5 h-64 rounded-3xl overflow-hidden mb-6 relative justify-center items-center">
      {/* Background stylized grid lines to resemble a map */}
      <View style={StyleSheet.absoluteFill} className="opacity-10 flex-col justify-between p-4">
        {[...Array(6)].map((_, i) => (
          <View key={i} className="h-[1px] w-full bg-white/40" />
        ))}
      </View>
      <View style={StyleSheet.absoluteFill} className="opacity-10 flex-row justify-between p-4">
        {[...Array(6)].map((_, i) => (
          <View key={i} className="w-[1px] h-full bg-white/40" />
        ))}
      </View>

      {/* Road polyline vector simulation (Dashed lines representing curved street) */}
      <View style={styles.roadContainer}>
        {/* Left half road */}
        <View 
          className="absolute border-t border-dashed border-white/25 w-32 rotate-[12deg] left-14 top-[145px]" 
        />
        {/* Right half road */}
        <View 
          className="absolute border-t border-dashed border-white/25 w-36 -rotate-[22deg] left-[150px] top-[95px]" 
        />
      </View>

      {/* Node 1: Restaurant Pin */}
      <View style={{ left: startX - 18, top: startY - 20 }} className="absolute items-center">
        <View className="bg-orange-500/20 border border-orange-500 rounded-full p-2.5 shadow-md justify-center items-center">
          <Ionicons name="restaurant" size={16} color="#ff5a36" />
        </View>
        <Text className="text-[10px] text-gray-400 font-bold mt-1 bg-black/60 px-1.5 py-0.5 rounded">Store</Text>
      </View>

      {/* Node 2: Home Pin */}
      <View style={{ left: endX - 18, top: endY - 20 }} className="absolute items-center">
        <View className="bg-green-500/20 border border-green-500 rounded-full p-2.5 shadow-md justify-center items-center">
          <Ionicons name="home" size={16} color="#10b981" />
        </View>
        <Text className="text-[10px] text-gray-400 font-bold mt-1 bg-black/60 px-1.5 py-0.5 rounded">Home</Text>
      </View>

      {/* Animated Node 3: Rider Position */}
      {status !== "delivered" && status !== "cancelled" && (
        <Animated.View 
          style={{ 
            left: Animated.subtract(riderX, 18), 
            top: Animated.subtract(riderY, 18),
            position: "absolute",
            zIndex: 10
          }}
          className="items-center"
        >
          {/* Pulsing ring */}
          <Animated.View 
            style={{ 
              transform: [{ scale: pulseAnim }],
              position: "absolute",
              width: 36,
              height: 36,
              borderRadius: 18,
              borderWidth: 2,
              borderColor: "rgba(255, 90, 54, 0.4)",
              backgroundColor: "rgba(255, 90, 54, 0.15)"
            }}
          />
          <View className="bg-[#ff5a36] w-9 h-9 rounded-full shadow-lg justify-center items-center border border-white/20">
            <Ionicons 
              name={status === "picked" ? "bicycle" : "timer-outline"} 
              size={18} 
              color="white" 
            />
          </View>
        </Animated.View>
      )}

      {/* Status log overlay header */}
      <View className="absolute top-4 left-4 bg-black/80 border border-white/10 rounded-xl px-3 py-1.5 flex-row items-center">
        <View className={`w-2 h-2 rounded-full mr-2 ${status === "picked" ? "bg-orange-500 animate-pulse" : "bg-[#ff5a36]"}`} />
        <Text className="text-white text-xs font-black capitalize pl-1">
          {status === "picked" ? "Rider In Transit" : `Status: ${status}`}
        </Text>
      </View>

      {/* Simulator indicator watermark */}
      <Text className="absolute bottom-2 right-4 text-[9px] text-gray-500 font-semibold tracking-wider">
        🗺️ LIVE MOCK GPS RADAR
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  roadContainer: {
    ...StyleSheet.absoluteFill,
    zIndex: 1
  }
});
