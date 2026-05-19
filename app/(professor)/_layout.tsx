// app/(professor)/_layout.tsx

import { Tabs } from "expo-router";
import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import {
  LayoutDashboard,
  Upload,
  BookPlus,
  Users,
  UserCircle,
  LucideIcon,
} from "lucide-react-native";

const Theme = {
  bar: "#1C1C1E",
  green: "#22C55E",
  muted: "#5A5A5E",
  white: "#FFFFFF",
};

// ── Tab Icon ──────────────────────────────────────────────────────────────────

interface TabIconProps {
  icon: LucideIcon;
  label: string;
  focused: boolean;
}

function TabIcon({
  icon: Icon,
  label,
  focused,
}: TabIconProps) {
  const iconColor = focused ? Theme.white : Theme.muted;

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
      
      {/* 1. THE FLOATING FAB BUBBLE & ICON */}
      <MotiView
        animate={{
          translateY: focused ? -22 : -2, 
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
            scale: focused ? 1 : 0.4,
            opacity: focused ? 1 : 0,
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

        {/* The Icon Wrapper */}
        <View style={{ position: "relative" }}>
          <Icon
            size={focused ? 24 : 22}
            color={iconColor}
            strokeWidth={focused ? 2.4 : 2}
          />
        </View>
      </MotiView>

      {/* 2. THE TEXT LABEL */}
      <MotiView
        animate={{
          translateY: focused ? 16 : 18, 
          opacity: focused ? 1 : 0.5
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
            fontWeight: focused ? "700" : "500",
            color: iconColor, 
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
          marginHorizontal: 1, // Matched perfectly to your student layout
          borderRadius: 10,    // Matched perfectly to your student layout
          height: 74,          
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

          const onPress = () => {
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

export default function ProfessorLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={LayoutDashboard}
              label="Home"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="upload"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={Upload}
              label="Upload"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="add-class"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={BookPlus}
              label="Add"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="students"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon={Users}
              label="Students"
              focused={focused}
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
            />
          ),
        }}
      />
    </Tabs>
  );
}