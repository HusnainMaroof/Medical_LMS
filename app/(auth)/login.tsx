import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  GraduationCap,
  BookOpenCheck,
} from "lucide-react-native";
import { useAuth, UserRole } from "@/context/AppContext";
import { useRouter } from "expo-router";

// ─── Medical Plus SVG Logo (inline via View shapes) ──────────────────────────
function MedicalLogo() {
  return (
    <View className="items-center justify-center w-20 h-20">
      {/* Outer circle */}
      <View
        className="w-20 h-20 rounded-full items-center justify-center"
        style={{ backgroundColor: "#EEF2FF" }}
      >
        {/* Plus shape — vertical bar */}
        <View className="absolute w-[14px] h-[38px] rounded-full bg-[#4F46E5]" />
        {/* Plus shape — horizontal bar */}
        <View className="absolute w-[38px] h-[14px] rounded-full bg-[#4F46E5]" />
      </View>
    </View>
  );
}

// ─── Input Field ─────────────────────────────────────────────────────────────
function AppInput({
  icon: Icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
}: {
  icon: React.FC<{ size: number; color: string; strokeWidth: number }>;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(!secureTextEntry);

  return (
    <View
      className="flex-row items-center h-[54px] rounded-2xl border px-4 gap-x-3"
      style={{
        borderColor: focused ? "#4F46E5" : "#E8EAF0",
        backgroundColor: "#FAFAFA",
      }}
    >
      <Icon size={18} color={focused ? "#4F46E5" : "#A0ABC0"} strokeWidth={2} />
      <TextInput
        className="flex-1 text-[15px] text-slate-800"
        style={{ fontWeight: "500" }}
        placeholder={placeholder}
        placeholderTextColor="#B8C0CC"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry && !visible}
        autoCapitalize="none"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {secureTextEntry && (
        <Pressable onPress={() => setVisible((v) => !v)} hitSlop={12}>
          {visible ? (
            <EyeOff size={18} color="#B8C0CC" strokeWidth={2} />
          ) : (
            <Eye size={18} color="#B8C0CC" strokeWidth={2} />
          )}
        </Pressable>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const scale = useSharedValue(1);
  const animBtn = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleLogin = () => {
    if (!email || !password) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    setIsBusy(true);
    setTimeout(() => {
      setIsBusy(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      login(email, role);
    }, 1500);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
      style={{ backgroundColor: "#F7F8FC" }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-6 pt-14 pb-10">
          {/* ── Back Button ───────────────────────────────── */}
          <Animated.View entering={FadeIn.duration(400)}>
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 rounded-full items-center justify-center mb-8"
              style={{ backgroundColor: "#ECEEF5" }}
            >
              <ArrowLeft size={20} color="#1E293B" strokeWidth={2.5} />
            </Pressable>
          </Animated.View>

          {/* ── Logo + Brand ──────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.delay(50).duration(500)}
            className="items-center mb-8"
          >
            <MedicalLogo />
            <Text
              className="text-[#4F46E5] mt-3 text-base"
              style={{ fontWeight: "700", letterSpacing: 0.5 }}
            >
              MedLearn
            </Text>
          </Animated.View>

          {/* ── Heading ───────────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(500)}
            className="items-center mb-8"
          >
            <Text
              className="text-slate-900 text-[26px] mb-2"
              style={{ fontWeight: "800" }}
            >
              Welcome Back
            </Text>
            <Text
              className="text-slate-400 text-[14px] text-center leading-5"
              style={{ fontWeight: "500" }}
            >
              Sign in to continue your{"\n"}medical education journey
            </Text>
          </Animated.View>

          {/* ── Role Selector ─────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.delay(150).duration(500)}
            className="flex-row gap-x-3 mb-6"
          >
            {[
              {
                key: "student" as UserRole,
                label: "Student",
                Icon: GraduationCap,
              },
              {
                key: "professor" as UserRole,
                label: "Professor",
                Icon: BookOpenCheck,
              },
            ].map(({ key, label, Icon }) => (
              <Pressable
                key={key}
                onPress={() => {
                  setRole(key);
                  Haptics.selectionAsync();
                }}
                className="flex-1 flex-row items-center justify-center gap-x-2 h-12 rounded-2xl border"
                style={{
                  backgroundColor: role === key ? "#4F46E5" : "#FFFFFF",
                  borderColor: role === key ? "#4F46E5" : "#E8EAF0",
                  shadowColor: role === key ? "#4F46E5" : "#000",
                  shadowOffset: { width: 0, height: role === key ? 4 : 1 },
                  shadowOpacity: role === key ? 0.2 : 0.04,
                  shadowRadius: role === key ? 10 : 4,
                  elevation: role === key ? 5 : 1,
                }}
              >
                <Icon
                  size={16}
                  color={role === key ? "#FFFFFF" : "#94A3B8"}
                  strokeWidth={2.5}
                />
                <Text
                  className="text-[13px]"
                  style={{
                    fontWeight: "700",
                    color: role === key ? "#FFFFFF" : "#64748B",
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </Animated.View>

          {/* ── Input Fields ──────────────────────────────── */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            className="gap-y-3 mb-2"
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

          {/* ── Forgot Password ───────────────────────────── */}
          <Animated.View
            entering={FadeInDown.delay(250).duration(500)}
            className="items-end mb-8 mt-1"
          >
            <Pressable hitSlop={10}>
              <Text
                className="text-[13px]"
                style={{ color: "#EF4444", fontWeight: "700" }}
              >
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
                    backgroundColor: "#4F46E5",
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: "#4F46E5",
                    shadowOffset: { width: 0, height: 6 },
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
                    className="text-white text-[15px]"
                    style={{ fontWeight: "700", letterSpacing: 0.3 }}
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
            className="items-center mt-8 gap-y-3"
          >
            <Text
              className="text-slate-400 text-[13px]"
              style={{ fontWeight: "500" }}
            >
              Don't have an account?{" "}
              <Text style={{ color: "#4F46E5", fontWeight: "700" }}>
                Request Access
              </Text>
            </Text>

            <Text
              className="text-slate-300 text-[11px] tracking-wide"
              style={{ fontWeight: "500" }}
            >
              HIPAA Compliant · Secured · v1.0.0
            </Text>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
