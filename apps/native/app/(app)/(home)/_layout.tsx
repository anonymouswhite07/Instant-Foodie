import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="search" />
      <Stack.Screen name="restaurant/[id]" />
      <Stack.Screen name="item/[id]" />
    </Stack>
  );
}
