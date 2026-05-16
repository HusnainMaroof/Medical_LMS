import "../global.css";
import Toast from "react-native-toast-message";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "@/hooks/use-color-scheme";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { selectIsHydrated, selectUser, useAuthStore } from "@/store/auth.store";
import { useEffect } from "react";
import { initDeviceId } from "@/apis/client";

// ──────────────────────────────────────────────
// TanStack Query client
// ──────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      retry: 2,
    },
  },
});

// ──────────────────────────────────────────────
// Route guard
// Must be rendered INSIDE QueryClientProvider so any
// child queries in guarded screens have access to the client
// ──────────────────────────────────────────────
function RouteGuard() {
  const user = useAuthStore(selectUser);
  const isHydrated = useAuthStore(selectIsHydrated);
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const segments = useSegments();
  const router = useRouter();

  // Signal guard to activate after first render
  // MMKV data is already in Zustand — this just flips the flag
  useEffect(() => {
    setHydrated();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const inAuth = segments[0] === "(auth)";
    const inStudent = segments[0] === "(studentDashboard)";
    const inProfessor = segments[0] === "(professor)";

    if (!user) {
      if (!inAuth) router.replace("/(auth)/login");
      return;
    }

    if (user.role === "student" && !inStudent) {
      router.replace("/(studentDashboard)/home");
    } else if (user.role === "professor" && !inProfessor) {
      router.replace("/(professor)/dashboard");
    }
  }, [user, isHydrated, segments]);

  return null;
}

// ──────────────────────────────────────────────
// Initial route — expo-router starts here
// ──────────────────────────────────────────────
export const unstable_settings = {
  initialRouteName: "(auth)",
};

// ──────────────────────────────────────────────
// Root layout
// Provider order (outermost → innermost):
//   GestureHandlerRootView
//     ThemeProvider
//       QueryClientProvider   ← added, was missing
//         RouteGuard          ← now actually rendered
//         Slot
//         StatusBar
//         Toast
// ──────────────────────────────────────────────
export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    // Generate + store device ID once on app start
    // Non-blocking — doesn't delay first render
    initDeviceId().catch(console.error);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <QueryClientProvider client={queryClient}>
          <RouteGuard />
          <Slot />
          <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
          <Toast />
        </QueryClientProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
