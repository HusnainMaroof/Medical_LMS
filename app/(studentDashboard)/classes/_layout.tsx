/**
 * app/(studentDashboard)/classes/_layout.tsx
 * Owns: index + [classId] (classId has its own _layout)
 */
import { Stack } from "expo-router";

export default function ClassesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#F9FAFB" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[classId]" />
    </Stack>
  );
}
