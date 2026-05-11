import { View, Text, Pressable } from "react-native";
import { MotiView, MotiText } from "moti";
import { AnimatePresence } from "framer-motion"; // Or use Moti's AnimatePresence

export function TabIcon({
  icon: Icon,
  label,
  focused,
  badge,
}: {
  icon: any;
  label: string;
  focused: boolean;
  badge?: number;
}) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", width: 70 }}>
      {/* Animated Pill Background */}
      <MotiView
        animate={{
          backgroundColor: focused ? "#6366F1" : "transparent",
          width: focused ? 60 : 40,
          opacity: 1,
        }}
        transition={{
          type: "spring",
          damping: 15,
          stiffness: 150,
        }}
        style={{
          height: 32,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <MotiView
          animate={{
            scale: focused ? 1.1 : 1,
          }}
        >
          <Icon
            size={22}
            color={focused ? "#FFFFFF" : "#64748B"}
            strokeWidth={focused ? 2.2 : 2}
          />
        </MotiView>

        {/* Badge - Polished */}
        {badge && (
          <View
            style={{
              position: "absolute",
              top: -2,
              right: focused ? 10 : 4,
              backgroundColor: "#EF4444",
              minWidth: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: "#000",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontSize: 8, fontWeight: "bold" }}>
              {badge}
            </Text>
          </View>
        )}
      </MotiView>

      {/* Animated Label */}
      <MotiText
        animate={{
          opacity: focused ? 1 : 0.6,
          translateY: focused ? 0 : 2,
        }}
        style={{
          fontSize: 11,
          fontWeight: focused ? "600" : "400",
          color: focused ? "#FFFFFF" : "#64748B",
          marginTop: 4,
        }}
      >
        {label}
      </MotiText>
    </View>
  );
}