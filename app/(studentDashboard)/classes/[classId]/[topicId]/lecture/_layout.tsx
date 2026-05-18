/**
 * app/(studentDashboard)/classes/[classId]/[topicId]/lecture/_layout.tsx
 */
import { Stack } from "expo-router";

export default function LectureLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[lectureId]" />
    </Stack>
  );
}
