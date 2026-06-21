import "../global.css";
import { Stack, useRouter, useSegments } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ActivityIndicator, View } from "react-native";

import { AppThemeProvider } from "@/contexts/app-theme-context";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { LocationProvider } from "@/contexts/location-context";
import { SocketProvider } from "@/contexts/socket-context";
import { registerForPushNotificationsAsync } from "@/lib/notifications";
import { useUpdateCheck } from "@/lib/updates";

export const unstable_settings = {
  initialRouteName: "(auth)",
};

function StackLayout() {
  const { token, rider, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const segs = segments as string[];
    const inAuthGroup = segs[0] === "(auth)";
    const isRegistering = segs[1] === "register";

    if (!token) {
      // Not logged in -> force onboarding
      if (!inAuthGroup) {
        router.replace("/(auth)/onboarding");
      }
    } else {
      // Logged in but profile doc not complete -> force registration page
      if (!rider) {
        if (!isRegistering) {
          router.replace("/(auth)/register");
        }
      } else {
        // Logged in and registered -> force main dashboard
        if (inAuthGroup) {
          router.replace("/(app)/(home)");
        }
      }
    }
  }, [token, rider, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0b0c10", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#ff5a36" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(app)" options={{ headerShown: false }} />
    </Stack>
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
                <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
                  <StackLayout />
                </HeroUINativeProvider>
              </LocationProvider>
            </SocketProvider>
          </AuthProvider>
        </AppThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
