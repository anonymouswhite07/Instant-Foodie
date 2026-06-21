import React from "react";
import { View, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

type SearchBarProps = {
  value?: string;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
  placeholder?: string;
  onFilterPress?: () => void;
  editable?: boolean;
};

export default function SearchBar({
  value = "",
  onChangeText,
  onPress,
  placeholder = "Search dishes, restaurants or cuisines...",
  onFilterPress,
  editable = true
}: SearchBarProps) {
  
  const handleInputPress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const handleFilterPress = () => {
    if (onFilterPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onFilterPress();
    }
  };

  const Container = onPress ? Pressable : View;

  return (
    <Container 
      onPress={onPress ? handleInputPress : undefined}
      className="flex-row items-center border border-white/5 bg-[#121820] rounded-2xl px-4 py-3 shadow-md"
    >
      <Ionicons name="search" size={20} color="#8f9cae" className="mr-3" />
      
      {onPress ? (
        <View className="flex-1 justify-center py-1">
          <TextInput
            editable={false}
            value={value}
            placeholder={placeholder}
            placeholderTextColor="#5f6d7e"
            className="text-white font-semibold text-sm h-5"
          />
        </View>
      ) : (
        <TextInput
          editable={editable}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#5f6d7e"
          className="flex-1 text-white font-semibold text-sm py-1 h-8"
        />
      )}

      {onFilterPress && (
        <Pressable 
          onPress={handleFilterPress}
          className="pl-3 border-l border-white/10"
        >
          <Ionicons name="options-outline" size={20} color="#ff5a36" />
        </Pressable>
      )}
    </Container>
  );
}
