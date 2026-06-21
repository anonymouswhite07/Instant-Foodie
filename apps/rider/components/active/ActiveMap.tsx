import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DrivingRouteState } from "@/contexts/location-context";

type ActiveMapProps = {
  activeRouteState: DrivingRouteState;
  restaurantName?: string;
};

export default function ActiveMap({
  activeRouteState,
  restaurantName = "Kitchen"
}: ActiveMapProps) {
  
  const progressVal = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse rider icon
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.6,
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

  // Adjust animated indicator based on trip state
  useEffect(() => {
    let target = 0;
    if (activeRouteState === "to_restaurant") target = 0.3;
    else if (activeRouteState === "arrived_restaurant") target = 0.5;
    else if (activeRouteState === "to_customer") target = 0.8;
    else if (activeRouteState === "arrived_customer") target = 1.0;

    Animated.timing(progressVal, {
      toValue: target,
      duration: 2500,
      useNativeDriver: false
    }).start();
  }, [activeRouteState]);

  // Node positions
  const startX = 50;  // Start point X
  const startY = 200; // Start point Y

  const restX = 160;  // Restaurant X
  const restY = 130;  // Restaurant Y

  const custX = 270;  // Customer X
  const custY = 60;   // Customer Y

  // Interpolated coordinates of Rider position
  const riderX = progressVal.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [startX, restX, custX]
  });

  const riderY = progressVal.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [startY, restY, custY]
  });

  return (
    <View className="bg-[#121820] border border-white/5 h-64 rounded-3xl overflow-hidden mb-6 relative justify-center items-center">
      {/* Background stylized grid lines */}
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

      {/* Dashed roads */}
      <View style={styles.roadContainer}>
        {/* Road 1: start to diner */}
        <View 
          className="absolute border-t border-dashed border-white/20 w-32 rotate-[-30deg] left-14 top-[170px]" 
        />
        {/* Road 2: diner to customer */}
        <View 
          className="absolute border-t border-dashed border-white/20 w-32 rotate-[-30deg] left-[165px] top-[95px]" 
        />
      </View>

      {/* Node: Start Position */}
      <View style={{ left: startX - 14, top: startY - 14 }} className="absolute items-center">
        <View className="bg-white/10 border border-white/20 rounded-full p-2.5 shadow-md">
          <Ionicons name="flag" size={12} color="#aaa" />
        </View>
        <Text className="text-[8px] text-gray-500 font-bold mt-1">Start</Text>
      </View>

      {/* Node: Restaurant Pin */}
      <View style={{ left: restX - 18, top: restY - 18 }} className="absolute items-center">
        <View className="bg-orange-500/20 border border-orange-500 rounded-full p-2.5 shadow-md justify-center items-center">
          <Ionicons name="restaurant" size={16} color="#ff5a36" />
        </View>
        <Text className="text-[9px] text-gray-400 font-bold mt-1 bg-black/60 px-1.5 py-0.5 rounded" numberOfLines={1}>
          {restaurantName.slice(0, 10)}
        </Text>
      </View>

      {/* Node: Customer Pin */}
      <View style={{ left: custX - 18, top: custY - 18 }} className="absolute items-center">
        <View className="bg-green-500/20 border border-green-500 rounded-full p-2.5 shadow-md justify-center items-center">
          <Ionicons name="home" size={16} color="#10b981" />
        </View>
        <Text className="text-[9px] text-gray-400 font-bold mt-1 bg-black/60 px-1.5 py-0.5 rounded">Dropoff</Text>
      </View>

      {/* Animated Driver Pin */}
      <Animated.View 
        style={{ 
          left: Animated.subtract(riderX, 18), 
          top: Animated.subtract(riderY, 18),
          position: "absolute",
          zIndex: 10
        }}
        className="items-center"
      >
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
            name="bicycle" 
            size={18} 
            color="white" 
          />
        </View>
      </Animated.View>

      {/* Header Overlay info */}
      <View className="absolute top-4 left-4 bg-black/80 border border-white/10 rounded-xl px-3 py-1.5 flex-row items-center">
        <View className="w-2 h-2 rounded-full mr-2 bg-[#ff5a36] animate-pulse" />
        <Text className="text-white text-xs font-black capitalize pl-1">
          {activeRouteState === "to_restaurant" ? "Ticking coordinates to Diner"
            : activeRouteState === "arrived_restaurant" ? "At Kitchen Shop"
            : activeRouteState === "to_customer" ? "Riding to Client"
            : activeRouteState === "arrived_customer" ? "At Customer Doorstep"
            : "Standby GPS Radar"}
        </Text>
      </View>

      {/* Watermark */}
      <Text className="absolute bottom-2 right-4 text-[9px] text-gray-500 font-semibold tracking-wider">
        🏍️ RIDER GPS DISPATCH CANVAS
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
