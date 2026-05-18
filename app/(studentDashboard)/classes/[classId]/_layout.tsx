/**
 * app/(studentDashboard)/classes/[classId]/_layout.tsx
 */
import { Stack } from "expo-router";

export default function ClassIdLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#F9FAFB" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[topicId]" />
    </Stack>
  );
}