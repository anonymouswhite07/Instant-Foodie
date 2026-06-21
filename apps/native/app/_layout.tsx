import "@/global.css";
import { Stack, useRouter, useSegments } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ActivityIndicator, View } from "react-native";

import { AppThemeProvider } from "@/contexts/app-theme-context";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import { LocationProvider } from "@/contexts/location-context";
import { SocketProvider } from "@/contexts/socket-context";
import { registerForPushNotificationsAsync } from "@/lib/notifications";
import { useUpdateCheck } from "@/lib/updates";
import { WebContainer } from "@/components/common/web-container";

export const unstable_settings = {
  initialRouteName: "(auth)",
};

function StackLayout() {
  const { token, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!token) {
      // If not logged in and not in the auth routes group, force redirect to onboarding
      if (!inAuthGroup) {
        router.replace("/(auth)/onboarding");
      }
    } else {
      // If logged in and in the auth routes, force redirect to main app tabs
      if (inAuthGroup) {
        router.replace("/(app)");
      }
    }
  }, [token, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0b0c10", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#ff5a36" />
      </View>
    );
  }

  return (
    <WebContainer>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ title: "Quick Options", presentation: "modal" }} />
      </Stack>
    </WebContainer>
  );
}

export default function Layout() {
  useUpdateCheck();
  useEffect(() => {
    registerForPushNotificationsAsync().catch(console.warn);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <AppThemeProvider>
          <AuthProvider>
            <SocketProvider>
              <LocationProvider>
                <CartProvider>
                  <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
                    <StackLayout />
                  </HeroUINativeProvider>
                </CartProvider>
              </LocationProvider>
            </SocketProvider>
          </AuthProvider>
        </AppThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
