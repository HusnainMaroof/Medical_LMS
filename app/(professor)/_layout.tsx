
// app/(professor)/_layout.tsx
import { Tabs } from "expo-router";
import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView } from "moti";
import {
  LayoutDashboard,
  Upload,
  BookPlus,
  Users,
  UserCircle,
} from "lucide-react-native";

const C = {
  bar: "#1C1C1E",
  fabRing: "#141414",
  green: "#22C55E",
  muted: "#5A5A5E",
  white: "#FFFFFF",
};

function TabIcon({
  icon: Icon,
  label,
  focused,
}: {
  icon: any;
  label: string;
  focused: boolean;
}) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", gap: 3 }}>
      <MotiView
        animate={{ scale: focused ? 1.18 : 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 220 }}
      >
        <Icon
          size={22}
          color={focused ? C.green : C.muted}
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
            color: focused ? C.green : C.muted,
            letterSpacing: 0.2,
          }}
        >
          {label}
        </Text>
      </MotiView>
    </View>
  );
}

function FABIcon({ focused }: { focused: boolean }) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", top: -22 }}>
      <View
        style={{
          width: 62,
          height: 62,
          borderRadius: 31,
          backgroundColor: C.fabRing,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.55,
          shadowRadius: 12,
          elevation: 18,
        }}
      >
        <MotiView
          animate={{
            scale: focused ? 0.88 : 1,
            rotate: focused ? "45deg" : "0deg",
          }}
          transition={{ type: "spring", damping: 13, stiffness: 200 }}
          style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: C.green,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <BookPlus size={22} color={C.white} strokeWidth={2.4} />
        </MotiView>
      </View>
    </View>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingBottom: insets.bottom || 8,
        backgroundColor: "transparent",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          backgroundColor: C.bar,
          marginHorizontal: 14,
          borderRadius: 30,
          paddingHorizontal: 8,
          paddingTop: 10,
          paddingBottom: 10,
          alignItems: "center",
          justifyContent: "space-around",
          overflow: "visible",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.45,
          shadowRadius: 18,
          elevation: 22,
        }}
      >
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const isFAB = route.name === "add-class";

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

          if (isFAB) {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={{ flex: 1, alignItems: "center" }}
              >
                <FABIcon focused={focused} />
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={{ flex: 1, alignItems: "center" }}
            >
              {options.tabBarIcon?.({ focused, color: "", size: 22 })}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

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
            <TabIcon icon={LayoutDashboard} label="Home" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="upload"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={Upload} label="Upload" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="add-class"
        options={{
          tabBarIcon: () => null,
        }}
      />

      {/*
        ✅ Use "students" — works because students/_layout.tsx exists.
        ❌ Remove the old _layout_students.tsx file from your project entirely.
      */}
      <Tabs.Screen
        name="students"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={Users} label="Students" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={UserCircle} label="Profile" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
