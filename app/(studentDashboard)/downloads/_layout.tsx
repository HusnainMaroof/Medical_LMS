/**
 * app/(studentDashboard)/downloads/_layout.tsx
 */
import { Stack } from "expo-router";

export default function DownloadsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F9FAFB" },
      }}
    >
      <Stack.Screen name="index" options={{ animation: "fade" }} />
      <Stack.Screen
        name="[downloadId]"
        options={{
          presentation: "fullScreenModal",
          animation: "slide_from_bottom",
          contentStyle: { backgroundColor: "#030712" },
        }}
      />
    </Stack>
  );
}