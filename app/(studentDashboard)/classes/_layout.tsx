/**
 * app/(student)/classes/_layout.tsx
 * Root stack for the classes route group.
 * Only registers "index" here — [classId] group gets its own _layout.tsx
 */

import { Stack } from "expo-router";

export default function ClassesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#F7F8FC" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[classId]" />
    </Stack>
  );
}
