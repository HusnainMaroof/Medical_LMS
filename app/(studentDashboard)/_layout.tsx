// app/(studentDashboard)/_layout.tsx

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
} from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useIsOnline } from "@/hooks/useNetworkQ";

const Theme = {
  bar: "#1C1C1E",
  green: "#22C55E",
  muted: "#5A5A5E",
  white: "#FFFFFF",
  dim: "#5A5A5E", 
};

// ── Tab Icon ──────────────────────────────────────────────────────────────────

interface TabIconProps {
  icon: LucideIcon;
  label: string;
  focused: boolean;
  offline?: boolean;
  isDownloads?: boolean;
}

function TabIcon({
  icon: Icon,
  label,
  focused,
  offline = false,
  isDownloads = false,
}: TabIconProps) {
  const isDisabled = offline && !isDownloads;
  
  // Guard the icon/text colors against offline states
  const activeIconColor = isDisabled ? Theme.dim : Theme.white;
  const inactiveIconColor = isDisabled ? Theme.dim : Theme.muted;

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
      
      {/* 1. THE FLOATING FAB BUBBLE & ICON */}
      <MotiView
        animate={{
          // Only levitate up if focused AND not disabled by offline guard
          translateY: focused && !isDisabled ? -22 : -2, 
        }}
        transition={{ type: "spring", damping: 16, stiffness: 220 }}
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10, 
        }}
      >
        {/* Outer Ring & Green Center Bubble */}
        <MotiView
          animate={{
            scale: focused && !isDisabled ? 1 : 0.4,
            opacity: focused && !isDisabled ? 1 : 0,
          }}
          transition={{ type: "spring", damping: 16, stiffness: 220 }}
          style={{
            position: "absolute",
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: Theme.bar, 
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.5,
            shadowRadius: 12,
            elevation: 12,
          }}
        >
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: Theme.green,
            }}
          />
        </MotiView>

        {/* The Icon Wrapper (Handles core icon rendering and pulsing offline indicator) */}
        <View style={{ position: "relative" }}>
          <Icon
            size={focused && !isDisabled ? 24 : 22}
            color={focused ? activeIconColor : inactiveIconColor}
            strokeWidth={focused && !isDisabled ? 2.4 : 2}
          />

          {/* Preserved: Offline pulsing dot on downloads tab */}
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
                top: -4,
                right: -6,
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: "#10B981",
                borderWidth: 1.5,
                borderColor: Theme.bar,
              }}
            />
          )}
        </View>
      </MotiView>

      {/* 2. THE TEXT LABEL */}
      <MotiView
        animate={{
          translateY: focused && !isDisabled ? 16 : 18, 
          opacity: isDisabled ? 0.3 : focused ? 1 : 0.5
        }}
        transition={{ type: "spring", damping: 16, stiffness: 220 }}
        style={{ 
          position: "absolute", 
          zIndex: 20 
        }} 
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: focused && !isDisabled ? "700" : "500",
            color: focused ? activeIconColor : inactiveIconColor, 
            letterSpacing: 0.3,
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
        paddingBottom: insets.bottom || 12,
        backgroundColor: "transparent",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          backgroundColor: Theme.bar,
          marginHorizontal: 1, // Layout Margin
          borderRadius: 15,     // Rounded modern floating bar look
          height: 74,           // Spacious vertical alignment
          alignItems: "center",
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

          // Preserved unchanged: Offline guard routing protection logic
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
              style={{ flex: 1, alignItems: "center", height: "100%", justifyContent: "center" }}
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