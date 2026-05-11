import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Toast from "react-native-toast-message";
import { Mail, Lock } from "lucide-react-native";
import { useAuth, UserRole } from "@/context/AppContext";
import { AppInput, Checkbox, MedicalLogo } from "@/components/auth/AuthHelper";
import { useRouter } from "expo-router";
import { MOCK_USERS } from "@/Mock Data/MockData";

// ── tokens ────────────────────────────────────────────────────────────────────
const C = {
  bg: "#F7F8FC",
  green: "#22C55E",
  greenFaint: "#F0FDF4",
  greenBorder: "#86EFAC",
  indigo: "#4F46E5",
  textPrimary: "#0F172A",
  textMuted: "#94A3B8",
  white: "#FFFFFF",
  border: "#E2E8F0",
  red: "#EF4444",
};

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const scale = useSharedValue(1);
  const animBtn = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleRoleSwitch = (r: UserRole) => {
    setRole(r);
    Haptics.selectionAsync();
  };

  const handleLogin = () => {
    if (!email.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        type: "error",
        text1: "Email required",
        text2: "Please enter your email address.",
      });
      return;
    }

    if (!password) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        type: "error",
        text1: "Password required",
        text2: "Please enter your password.",
      });
      return;
    }

    setIsBusy(true);

    setTimeout(() => {
      const found = MOCK_USERS.find(
        (u) =>
          u.email.toLowerCase() === email.trim().toLowerCase() &&
          u.password === password &&
          u.role === role,
      );

      if (!found) {
        setIsBusy(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Toast.show({
          type: "error",
          text1: "Login failed",
          text2: "Wrong email, password or role.",
        });
        return;
      }

      // Success
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.show({
        type: "success",
        text1: `Welcome, ${found.name.split(" ")[0]}!`,
        text2: "Redirecting to dashboard...",
      });
      login(found.email, found.role, found.name, found.id);

      setTimeout(() => {
        setIsBusy(false);
        if (found.role === "student") {
          router.replace("/(studentDashboard)/home" as any);
        } else {
          router.replace("/(professor)/dashboard" as any);
        }
      }, 900);
    }, 1400);
  };

  // ─── UI ───────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              flex: 1,
              paddingHorizontal: 24,
              paddingTop: 48,
              paddingBottom: 40,
            }}
          >
            {/* ── Logo ──────────────────────────────────────── */}
            <Animated.View
              entering={FadeIn.delay(50).duration(500)}
              style={{ alignItems: "center", marginBottom: 28 }}
            >
              <MedicalLogo />
              <Text
                style={{
                  color: C.green,
                  fontSize: 16,
                  fontWeight: "700",
                  marginTop: 12,
                  letterSpacing: 0.4,
                }}
              >
                MedLearn
              </Text>
            </Animated.View>

            {/* ── Heading ───────────────────────────────────── */}
            <Animated.View
              entering={FadeInDown.delay(100).duration(500)}
              style={{ alignItems: "center", marginBottom: 32 }}
            >
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: "800",
                  color: C.textPrimary,
                  marginBottom: 8,
                }}
              >
                Welcome Back
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: C.textMuted,
                  textAlign: "center",
                  lineHeight: 20,
                }}
              >
                Sign in to continue your{"\n"}medical education journey
              </Text>
            </Animated.View>

            {/* ── Role Tabs ─────────────────────────────────── */}
            <Animated.View
              entering={FadeInDown.delay(150).duration(500)}
              style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}
            >
              {[
                { key: "student" as UserRole, label: "Student" },
                { key: "professor" as UserRole, label: "Professor" },
              ].map(({ key, label }) => {
                const active = role === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => handleRoleSwitch(key)}
                    style={{
                      flex: 1,
                      height: 48,
                      borderRadius: 14,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: active ? C.green : C.white,
                      borderWidth: 1.5,
                      borderColor: active ? C.green : C.border,
                      shadowColor: active ? C.green : "#000",
                      shadowOffset: { width: 0, height: active ? 4 : 1 },
                      shadowOpacity: active ? 0.25 : 0.04,
                      shadowRadius: active ? 10 : 3,
                      elevation: active ? 5 : 1,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "700",
                        color: active ? C.white : "#64748B",
                      }}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </Animated.View>

            {/* ── Inputs ────────────────────────────────────── */}
            <Animated.View
              entering={FadeInDown.delay(200).duration(500)}
              style={{ gap: 12, marginBottom: 16 }}
            >
              <AppInput
                icon={Mail}
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
              />
              <AppInput
                icon={Lock}
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </Animated.View>

            {/* ── Remember + Forgot ─────────────────────────── */}
            <Animated.View
              entering={FadeInDown.delay(250).duration(500)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 32,
              }}
            >
              <Checkbox
                checked={rememberMe}
                onToggle={() => {
                  setRememberMe((v) => !v);
                  Haptics.selectionAsync();
                }}
              />
              <Pressable hitSlop={10}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.red }}>
                  Forgot your password?
                </Text>
              </Pressable>
            </Animated.View>

            {/* ── Sign In Button ────────────────────────────── */}
            <Animated.View entering={FadeInDown.delay(300).duration(500)}>
              <Pressable
                onPressIn={() => (scale.value = withSpring(0.97))}
                onPressOut={() => (scale.value = withSpring(1))}
                onPress={handleLogin}
                disabled={isBusy}
              >
                <Animated.View
                  style={[
                    animBtn,
                    {
                      height: 56,
                      borderRadius: 16,
                      backgroundColor: isBusy ? "#4ADE80" : C.green,
                      alignItems: "center",
                      justifyContent: "center",
                      shadowColor: C.green,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.35,
                      shadowRadius: 14,
                      elevation: 8,
                    },
                  ]}
                >
                  {isBusy ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text
                      style={{
                        color: C.white,
                        fontSize: 16,
                        fontWeight: "700",
                      }}
                    >
                      Sign in
                    </Text>
                  )}
                </Animated.View>
              </Pressable>
            </Animated.View>

            {/* ── Footer ────────────────────────────────────── */}
            <Animated.View
              entering={FadeInDown.delay(350).duration(500)}
              style={{ alignItems: "center", marginTop: 32, gap: 8 }}
            >
              <Text
                style={{ fontSize: 13, fontWeight: "500", color: C.textMuted }}
              >
                Don't have an account?{" "}
                <Text style={{ color: C.green, fontWeight: "700" }}>
                  Request Access
                </Text>
              </Text>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
