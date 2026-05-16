// ============================================================
// components/auth/AuthHelper.tsx
// Changes from original:
//   1. AppInput: added keyboardType prop (passed to TextInput)
//   2. Removed dead import: useAuth, UserRole from AppContext
// Everything else is verbatim.
// ============================================================

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardTypeOptions,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";
import { Eye, EyeOff, Check } from "lucide-react-native";

// ─── Animated Checkbox ────────────────────────────────────────────────────────
export function Checkbox({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  const progress = useSharedValue(checked ? 1 : 0);

  React.useEffect(() => {
    progress.value = withTiming(checked ? 1 : 0, { duration: 200 });
  }, [checked]);

  const boxStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ["#FFFFFF", "#4F46E5"],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      ["#E2E8F0", "#4F46E5"],
    ),
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: progress.value }],
  }));

  return (
    <Pressable
      onPress={onToggle}
      hitSlop={10}
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <Animated.View
        style={[
          boxStyle,
          {
            width: 22,
            height: 22,
            borderRadius: 6,
            borderWidth: 1.5,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <Animated.View style={checkStyle}>
          <Check size={13} color="#FFFFFF" strokeWidth={3} />
        </Animated.View>
      </Animated.View>
      <Text style={{ fontSize: 13, fontWeight: "600", color: "#64748B" }}>
        Remember me
      </Text>
    </Pressable>
  );
}

// ─── Input Field ─────────────────────────────────────────────────────────────
export function AppInput({
  icon: Icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
}: {
  icon: React.FC<{ size: number; color: string; strokeWidth: number }>;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(!secureTextEntry);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        height: 54,
        borderRadius: 16,
        borderWidth: 1.5,
        paddingHorizontal: 16,
        gap: 12,
        borderColor: focused ? "#4F46E5" : "#E8EAF0",
        backgroundColor: focused ? "#F5F3FF" : "#FAFAFA",
      }}
    >
      <Icon size={18} color={focused ? "#4F46E5" : "#A0ABC0"} strokeWidth={2} />
      <TextInput
        style={{
          flex: 1,
          fontSize: 15,
          fontWeight: "500",
          color: "#1E293B",
        }}
        placeholder={placeholder}
        placeholderTextColor="#C4CADA"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry && !visible}
        keyboardType={keyboardType}
        autoCapitalize="none"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {secureTextEntry && (
        <Pressable onPress={() => setVisible((v) => !v)} hitSlop={12}>
          {visible ? (
            <EyeOff size={18} color="#C4CADA" strokeWidth={2} />
          ) : (
            <Eye size={18} color="#C4CADA" strokeWidth={2} />
          )}
        </Pressable>
      )}
    </View>
  );
}

// ─── Medical Plus Logo ────────────────────────────────────────────────────────
export function MedicalLogo() {
  return (
    <View
      style={{
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "#EEF2FF",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          position: "absolute",
          width: 12,
          height: 32,
          borderRadius: 6,
          backgroundColor: "#4F46E5",
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 32,
          height: 12,
          borderRadius: 6,
          backgroundColor: "#4F46E5",
        }}
      />
    </View>
  );
}
