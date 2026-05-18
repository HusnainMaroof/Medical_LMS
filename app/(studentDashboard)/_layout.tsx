/**
 * app/(studentDashboard)/_layout.tsx
 *
 * ADDED:
 *   - useIsOnline() — when offline, non-downloads tabs are visually dimmed
 *     and pressing them shows a toast instead of navigating
 *   - Downloads tab shows a green dot indicator when offline
 *     (signals "this is where you need to go")
 */

import { Tabs } from "expo-router";
import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import {
  Home,
  BookOpen,
  DownloadCloud,
  UserCircle,
  LucideIcon,
  WifiOff,
} from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useIsOnline } from "@/hooks/useNetworkQ";

const Theme = {
  bar: "#1C1C1E",
  green: "#22C55E",
  muted: "#5A5A5E",
  white: "#FFFFFF",
  dim: "#2C2C2E", 
};

// ── Tab Icon ──────────────────────────────────────────────────────────────────

interface TabIconProps {
  icon: LucideIcon;
  label: string;
  focused: boolean;
  offline?: boolean; // true when network is down
  isDownloads?: boolean; // special indicator for downloads tab
}

function TabIcon({
  icon: Icon,
  label,
  focused,
  offline = false,
  isDownloads = false,
}: TabIconProps) {
  // When offline: only downloads tab is "live"; others are dimmed
  const isDisabled = offline && !isDownloads;
  const iconColor = isDisabled
    ? Theme.dim
    : focused
      ? Theme.green
      : Theme.muted;

  return (
    <View style={{ alignItems: "center", justifyContent: "center", gap: 3 }}>
      <View style={{ position: "relative" }}>
        <MotiView
          animate={{ scale: focused ? 1.18 : 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 220 }}
        >
          <Icon size={22} color={iconColor} strokeWidth={focused ? 2.5 : 1.8} />
        </MotiView>

        {/* Offline dot on downloads tab — pulses to draw attention */}
        {offline && isDownloads && (
          <MotiView
            from={{ opacity: 0.4, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "timing",
              duration: 800,
              loop: true,
            }}
            style={{
              position: "absolute",
              top: -2,
              right: -4,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#10B981",
              borderWidth: 1.5,
              borderColor: Theme.bar,
            }}
          />
        )}
      </View>

      <MotiView
        animate={{ opacity: isDisabled ? 0.3 : focused ? 1 : 0.5 }}
        transition={{ type: "timing", duration: 180 }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: focused ? "700" : "500",
            color: iconColor,
            letterSpacing: 0.2,
          }}
        >
          {label}
        </Text>
      </MotiView>
    </View>
  );
}

// ── Custom Tab Bar ────────────────────────────────────────────────────────────

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: insets.bottom || 16,
        backgroundColor: "transparent",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          backgroundColor: Theme.bar,
          marginHorizontal: 14,
          borderRadius: 30,
          paddingHorizontal: 8,
          paddingTop: 10,
          paddingBottom: 10,
          alignItems: "center",
          justifyContent: "space-around",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.45,
          shadowRadius: 20,
          elevation: 22,
        }}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const isDownloads = route.name === "downloads";

          // When offline, block navigation to non-download tabs
          const onPress = () => {
            if (!isOnline && !isDownloads) {
              Toast.show({
                type: "error",
                text1: "You're offline",
                text2: "Only downloaded content is available without internet.",
              });
              return;
            }

            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={{ flex: 1, alignItems: "center" }}
            >
              {options.tabBarIcon?.({
                focused,
                color: "",
                size: 22,
              })}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ── Layout ────────────────────────────────────────────────────────────────────

export default function StudentDashboardLayout() {
  const isOnline = useIsOnline();

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={Home}
              label="Home"
              focused={focused}
              offline={!isOnline}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="classes"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={BookOpen}
              label="Classes"
              focused={focused}
              offline={!isOnline}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="downloads"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={DownloadCloud}
              label="Downloads"
              focused={focused}
              offline={!isOnline}
              isDownloads
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={UserCircle}
              label="Profile"
              focused={focused}
              offline={!isOnline}
            />
          ),
        }}
      />
    </Tabs>
  );
}
