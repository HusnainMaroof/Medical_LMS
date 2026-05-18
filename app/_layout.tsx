/**
 * app/_layout.tsx
 *
 * ADDED: Offline guard in RouteGuard
 *
 * Logic:
 *   Online  → normal flow (no user → login, student → home, professor → dashboard)
 *   Offline + valid cached user → force to downloads screen (only offline content)
 *   Offline + no cached user   → force to login (shows network error there)
 *
 * When network comes back:
 *   → releases user back to their correct dashboard automatically
 *
 * Uses useIsOnline() from existing hooks/useNetwork.ts
 */
import { LogBox } from "react-native";
LogBox.ignoreLogs([
  "SafeAreaView has been deprecated and will be removed",
]);
import "../global.css";
import { useState, useEffect } from "react";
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
import { initDeviceId } from "@/apis/client";
import * as SplashScreen from "expo-splash-screen";
import { useIsOnline } from "@/hooks/useNetworkQ";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      retry: 2,
    },
  },
});

// ─── OfflineBanner ────────────────────────────────────────────────────────────
// Shown at top of screen when offline — subtle, non-blocking.

import { View, Text } from "react-native";
import { WifiOff } from "lucide-react-native";

function OfflineBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 999,
        backgroundColor: "#1F2937",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 48, // below status bar
        paddingBottom: 10,
        gap: 8,
      }}
    >
      <WifiOff size={14} color="#F9FAFB" />
      <Text
        style={{
          color: "#F9FAFB",
          fontSize: 12,
          fontWeight: "600",
          letterSpacing: 0.2,
        }}
      >
        You're offline — showing downloaded content only
      </Text>
    </View>
  );
}

// ─── RouteGuard ───────────────────────────────────────────────────────────────

function RouteGuard() {
  const user = useAuthStore(selectUser);
  const isHydrated = useAuthStore(selectIsHydrated);
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const segments = useSegments();
  const router = useRouter();
  const isOnline = useIsOnline();

  useEffect(() => {
    setHydrated();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const inAuth = segments[0] === "(auth)";
    const inStudent = segments[0] === "(studentDashboard)";
    const inProfessor = segments[0] === "(professor)";
    const inDownloads =
      segments[0] === "(studentDashboard)" && segments[1] === "downloads";

    // ── OFFLINE ────────────────────────────────────────────────────────────
    if (!isOnline) {
      if (!user) {
        // No cached user — can't do anything offline, keep on login screen
        // Login screen itself will show a network error when they try to log in
        if (!inAuth) router.replace("/(auth)/login");
        return;
      }

      // Valid cached user + offline
      if (user.role === "student") {
        // Only allow downloads screen offline — redirect everything else
        if (!inDownloads) {
          router.replace("/(studentDashboard)/downloads");
        }
        return;
      }

      // Professor offline — nothing to show offline, keep on login
      if (!inAuth) router.replace("/(auth)/login");
      return;
    }

    // ── ONLINE ─────────────────────────────────────────────────────────────
    if (!user) {
      if (!inAuth) router.replace("/(auth)/login");
      return;
    }

    if (user.role === "student" && !inStudent) {
      router.replace("/(studentDashboard)/home");
      return;
    }

    if (user.role === "professor" && !inProfessor) {
      router.replace("/(professor)/dashboard");
      return;
    }

    // Student came back online while on downloads screen
    // → release them to home so all tabs are accessible again
    if (isOnline && user.role === "student" && inStudent && inDownloads) {
      // Don't force redirect — let them stay on downloads if they want.
      // They can tap other tabs freely now that they're online.
      // Only redirect if they somehow ended up ONLY on downloads after reconnect
      // by checking segment depth — leave this to natural tab navigation.
    }
  }, [user, isHydrated, segments, isOnline]);

  return null;
}

export const unstable_settings = {
  initialRouteName: "(auth)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [appReady, setAppReady] = useState(false);
  const isOnline = useIsOnline();
  const user = useAuthStore(selectUser);

  useEffect(() => {
    initDeviceId()
      .catch(console.error)
      .finally(async () => {
        setAppReady(true);
        await SplashScreen.hideAsync();
      });
  }, []);

  if (!appReady) return null;

  // Show offline banner only for logged-in students
  const showOfflineBanner = !isOnline && !!user && user.role === "student";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <QueryClientProvider client={queryClient}>
          <RouteGuard />
          <Slot />
          {showOfflineBanner && <OfflineBanner visible />}
          <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
          <Toast />
        </QueryClientProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
