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

const Theme = {
  bar: "#1C1C1E",
  green: "#22C55E",
  muted: "#5A5A5E",
  white: "#FFFFFF",
};

// ── Custom Tab Icon ──────────────────────────────────────────────────────────
interface TabIconProps {
  icon: LucideIcon;
  label: string;
  focused: boolean;
}

function TabIcon({ icon: Icon, label, focused }: TabIconProps) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", gap: 3 }}>
      <MotiView
        animate={{ scale: focused ? 1.18 : 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 220 }}
      >
        <Icon
          size={22}
          color={focused ? Theme.green : Theme.muted}
          strokeWidth={focused ? 2.5 : 1.8}
        />
      </MotiView>
      <MotiView
        animate={{ opacity: focused ? 1 : 0.5 }}
        transition={{ type: "timing", duration: 180 }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: focused ? "700" : "500",
            color: focused ? Theme.green : Theme.muted,
            letterSpacing: 0.2,
          }}
        >
          {label}
        </Text>
      </MotiView>
    </View>
  );
}

// ── Custom Tab Bar ───────────────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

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

// ── Layout Configuration ─────────────────────────────────────────────────────
export default function StudentDashboardLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={Home} label="Home" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="classes"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={BookOpen} label="Classes" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="downloads"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={DownloadCloud} label="Downloads" focused={focused} />
          ),
        }}
      />

      {/* <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={UserCircle} label="Profile" focused={focused} />
          ),
        }}
      /> */}
    </Tabs>
  );
}
