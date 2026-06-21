import React, { useCallback } from "react";
import { Pressable, Text, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";

type AnimatedButtonProps = {
  onPress: () => void;
  children?: React.ReactNode;
  title?: string;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  hapticStyle?: Haptics.ImpactFeedbackStyle;
  style?: any;
};

export default function AnimatedButton({
  onPress,
  children,
  title,
  disabled = false,
  loading = false,
  variant = "primary",
  className = "",
  hapticStyle = Haptics.ImpactFeedbackStyle.Light,
  style
}: AnimatedButtonProps) {
  
  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    Haptics.impactAsync(hapticStyle);
    onPress();
  }, [onPress, disabled, loading, hapticStyle]);

  // Variant Styling configurations
  let btnClasses = "py-4 px-6 rounded-2xl flex-row justify-center items-center overflow-hidden ";
  let textClasses = "font-bold text-center text-base ";

  if (variant === "primary") {
    btnClasses += "bg-gradient-to-r from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]";
    textClasses += "text-white";
  } else if (variant === "secondary") {
    btnClasses += "bg-white/10 border border-white/10";
    textClasses += "text-white";
  } else if (variant === "danger") {
    btnClasses += "bg-red-500/20 border border-red-500/25";
    textClasses += "text-red-500";
  } else if (variant === "ghost") {
    btnClasses += "bg-transparent";
    textClasses += "text-gray-400";
  }

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={handlePress}
      style={({ pressed }) => [
        style,
        {
          opacity: pressed || disabled ? 0.85 : 1,
          transform: pressed && !disabled ? [{ scale: 0.96 }] : [{ scale: 1 }]
        }
      ]}
      className={`${btnClasses} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "white" : "#ff5a36"} size="small" className="mr-2" />
      ) : null}
      
      {children ? (
        children
      ) : (
        <Text className={`${textClasses}`}>{title}</Text>
      )}
    </Pressable>
  );
}
