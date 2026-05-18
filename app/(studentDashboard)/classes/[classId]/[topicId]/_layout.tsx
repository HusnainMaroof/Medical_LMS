/**
 * app/(studentDashboard)/classes/[classId]/[topicId]/_layout.tsx
 */
import { Stack } from "expo-router";

export default function TopicIdLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#F9FAFB" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen
        name="lecture/[lectureId]"
        options={{
          animation: "slide_from_bottom",
          presentation: "fullScreenModal",
          contentStyle: { backgroundColor: "#030712" },
        }}
      />
    </Stack>
  );
}