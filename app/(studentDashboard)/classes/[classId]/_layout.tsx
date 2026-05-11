/**
 * app/(student)/classes/[classId]/_layout.tsx
 * Stack for a single class — class detail + lecture player.
 */

import { Stack } from "expo-router";

export default function ClassIdLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#F7F8FC" },
      }}
    >
      {/* Class detail */}
      <Stack.Screen name="index" />

      {/* Lecture player — fullscreen modal with dark bg */}
      <Stack.Screen
        name="lecture/[lectureId]"
        options={{
          animation: "fade",
          presentation: "fullScreenModal",
          contentStyle: { backgroundColor: "#000000" },
        }}
      />
    </Stack>
  );
}
