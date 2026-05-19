// ============================================================
// app/(auth)/login.tsx
// CHANGE: "Forgot your password?" Pressable now navigates to
//         /(auth)/forgot-password using useRouter
// Everything else is identical to the original.
// ============================================================

import { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import * as Haptics from "expo-haptics";
import Toast from "react-native-toast-message";
import { Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react-native";
import { useRouter } from "expo-router";
import { loginApi } from "@/apis/auth.apis";
import { useAuthStore } from "@/store/auth.store";
import type { UserRole } from "@/type/auth.type";

const ICON_COLOR = {
  default: "#94A3B8",
  focused: "#4F46E5",
  error: "#EF4444",
  eye: "#CBD5E1",
} as const;

interface FieldState {
  value: string;
  error: boolean;
}

// ─────────────────────────────────────────────────────────────
// RolePill
// ─────────────────────────────────────────────────────────────
function RolePill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <MotiView
      animate={{
        backgroundColor: active ? "#22C55E" : "#FFFFFF",
        borderColor: active ? "#22C55E" : "#E2E8F0",
      }}
      transition={{ type: "timing", duration: 180 }}
      className="flex-1 h-12 rounded-xl border-[1.5px] overflow-hidden"
    >
      <Pressable
        onPress={onPress}
        className="flex-1 items-center justify-center"
        android_ripple={{ color: "rgba(0,0,0,0.06)", borderless: true }}
      >
        <Text
          className={`text-[13px] font-bold ${
            active ? "text-white" : "text-slate-500"
          }`}
        >
          {label}
        </Text>
      </Pressable>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// InputField
// ─────────────────────────────────────────────────────────────
function InputField({
  icon: Icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  hasError = false,
  shakeKey = 0,
  returnKeyType,
  onSubmitEditing,
  inputRef,
}: {
  icon: React.FC<{ size: number; color: string; strokeWidth: number }>;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address";
  hasError?: boolean;
  shakeKey?: number;
  returnKeyType?: "next" | "done";
  onSubmitEditing?: () => void;
  inputRef?: React.RefObject<TextInput | null>;
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  const borderColor = hasError ? "#EF4444" : focused ? "#4F46E5" : "#E2E8F0";
  const bgColor = hasError ? "#FEF2F2" : focused ? "#EEF2FF" : "#FAFAFA";
  const iconColor = hasError
    ? ICON_COLOR.error
    : focused
      ? ICON_COLOR.focused
      : ICON_COLOR.default;

  return (
    <MotiView
      key={shakeKey}
      animate={
        hasError
          ? { translateX: [0, -9, 9, -7, 7, -4, 4, 0] }
          : { translateX: 0 }
      }
      transition={
        hasError
          ? { type: "timing", duration: 380 }
          : { type: "timing", duration: 0 }
      }
    >
      <MotiView
        animate={{ borderColor, backgroundColor: bgColor }}
        transition={{ type: "timing", duration: 140 }}
        className="flex-row items-center h-[54px] rounded-2xl border-[1.5px] px-4 gap-3"
      >
        <Icon size={18} color={iconColor} strokeWidth={2} />
        <TextInput
          ref={inputRef}
          className="flex-1 text-[15px] font-medium text-slate-900"
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !visible}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={12}
            className="p-1"
          >
            {visible ? (
              <EyeOff size={18} color={ICON_COLOR.eye} strokeWidth={2} />
            ) : (
              <Eye size={18} color={ICON_COLOR.eye} strokeWidth={2} />
            )}
          </Pressable>
        )}
      </MotiView>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ErrorBanner
// ─────────────────────────────────────────────────────────────
function ErrorBanner({ message }: { message: string }) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: -8, scale: 0.96 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{ type: "spring", damping: 22, stiffness: 260 }}
      className="flex-row items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl p-3 mb-4"
    >
      <AlertCircle
        size={16}
        color="#EF4444"
        strokeWidth={2}
        style={{ marginTop: 1 }}
      />
      <Text className="flex-1 text-[13px] font-medium text-red-500 leading-[18px]">
        {message}
      </Text>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// MedicalLogo
// ─────────────────────────────────────────────────────────────
function MedicalLogo() {
  return (
    <View className="w-[72px] h-[72px] rounded-full bg-indigo-50 items-center justify-center">
      <View className="absolute w-3 h-8 rounded-full bg-indigo-600" />
      <View className="absolute w-8 h-3 rounded-full bg-indigo-600" />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// LoginScreen
// ─────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [role, setRole] = useState<UserRole>("student");
  const [isBusy, setIsBusy] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [email, setEmail] = useState<FieldState>({ value: "", error: false });
  const [password, setPassword] = useState<FieldState>({
    value: "",
    error: false,
  });
  const [emailShake, setEmailShake] = useState(0);
  const [passwordShake, setPasswordShake] = useState(0);

  const passwordRef = useRef<TextInput>(null);

  const shakeEmail = () => {
    setEmail((s) => ({ ...s, error: true }));
    setEmailShake((k) => k + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  const shakePassword = () => {
    setPassword((s) => ({ ...s, error: true }));
    setPasswordShake((k) => k + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  const shakeBoth = () => {
    setEmail((s) => ({ ...s, error: true }));
    setPassword((s) => ({ ...s, error: true }));
    setEmailShake((k) => k + 1);
    setPasswordShake((k) => k + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const handleLogin = useCallback(async () => {
    setApiError(null);
    setEmail((s) => ({ ...s, error: false }));
    setPassword((s) => ({ ...s, error: false }));

    if (!email.value.trim()) {
      shakeEmail();
      Toast.show({
        type: "error",
        text1: "Email required",
        text2: "Please enter your email address.",
      });
      return;
    }
    if (!password.value) {
      shakePassword();
      Toast.show({
        type: "error",
        text1: "Password required",
        text2: "Please enter your password.",
      });
      return;
    }

    setIsBusy(true);
    try {
      const { accessToken, refreshToken, user } = await loginApi({
        email: email.value.trim(),
        password: password.value,
        role,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.show({
        type: "success",
        text1: `Welcome, ${user.fullName.split(" ")[0]}!`,
        text2: "Redirecting to dashboard…",
      });
      setAuth(user, accessToken, refreshToken);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string }; status?: number };
        message?: string;
      };
      const status = axiosErr?.response?.status;
      const message =
        axiosErr?.response?.data?.message ??
        axiosErr?.message ??
        "Something went wrong. Please try again.";

      if (status === 401) shakeBoth();
      else if (status === 403) shakeEmail();
      else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      setApiError(message);
      Toast.show({
        type: "error",
        text1: status ? `Error ${status}` : "Login failed",
        text2: message,
      });
    } finally {
      setIsBusy(false);
    }
  }, [email.value, password.value, role, setAuth]);

  const handleRoleSwitch = (r: UserRole) => {
    setRole(r);
    setApiError(null);
    Haptics.selectionAsync();
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 px-6 pt-12 pb-10">
            {/* ── Logo ─────────────────────────────────────── */}
            <MotiView
              from={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                delay: 40,
                damping: 18,
                stiffness: 220,
              }}
              className="items-center mb-7"
            >
              <MedicalLogo />
              <Text className="text-green-500 text-base font-bold mt-3 tracking-wide">
                MedLearn
              </Text>
            </MotiView>

            {/* ── Heading ──────────────────────────────────── */}
            <MotiView
              from={{ opacity: 0, translateY: 18 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                delay: 100,
                damping: 20,
                stiffness: 240,
              }}
              className="items-center mb-8"
            >
              <Text className="text-[26px] font-extrabold text-slate-900 mb-2">
                Welcome Back
              </Text>
              <Text className="text-sm font-medium text-slate-400 text-center leading-5">
                Sign in to continue your{"\n"}medical education journey
              </Text>
            </MotiView>

            {/* ── Role Tabs ────────────────────────────────── */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", delay: 150, damping: 20 }}
              className="flex-row gap-3 mb-7"
            >
              {(["student", "professor"] as UserRole[]).map((r) => (
                <RolePill
                  key={r}
                  label={r === "student" ? "Student" : "Professor"}
                  active={role === r}
                  onPress={() => handleRoleSwitch(r)}
                />
              ))}
            </MotiView>

            {/* ── Error Banner ──────────────────────────────── */}
            {apiError ? <ErrorBanner message={apiError} /> : null}

            {/* ── Inputs ───────────────────────────────────── */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", delay: 200, damping: 20 }}
              className="gap-3 mb-5"
            >
              <InputField
                icon={Mail}
                placeholder="Enter your email"
                value={email.value}
                onChangeText={(t) => {
                  setEmail({ value: t, error: false });
                  if (apiError) setApiError(null);
                }}
                keyboardType="email-address"
                hasError={email.error}
                shakeKey={emailShake}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
              <InputField
                icon={Lock}
                placeholder="Enter your password"
                value={password.value}
                onChangeText={(t) => {
                  setPassword({ value: t, error: false });
                  if (apiError) setApiError(null);
                }}
                secureTextEntry
                hasError={password.error}
                shakeKey={passwordShake}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                inputRef={passwordRef}
              />
            </MotiView>

            {/* ── Forgot Password ───────────────────────────── */}
            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ type: "timing", delay: 250, duration: 300 }}
              className="items-end mb-8"
            >
              {/* ↓ ONLY CHANGE FROM ORIGINAL: navigate instead of noop */}
              <Pressable
                hitSlop={12}
                onPress={() => router.push("/(auth)/forgot-password" as any)}
              >
                <Text className="text-[13px] font-bold text-red-500">
                  Forgot your password?
                </Text>
              </Pressable>
            </MotiView>

            {/* ── Sign In Button ────────────────────────────── */}
            <MotiView
              from={{ opacity: 0, translateY: 12 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", delay: 300, damping: 20 }}
            >
              <Pressable
                onPress={handleLogin}
                disabled={isBusy}
                className="active:scale-[0.97]"
              >
                <MotiView
                  animate={{ backgroundColor: isBusy ? "#4ADE80" : "#22C55E" }}
                  transition={{ type: "timing", duration: 160 }}
                  className="h-14 rounded-2xl items-center justify-center"
                >
                  {isBusy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-bold tracking-[0.2px]">
                      Sign in as {role === "student" ? "Student" : "Professor"}
                    </Text>
                  )}
                </MotiView>
              </Pressable>
            </MotiView>

            {/* ── Footer ───────────────────────────────────── */}
            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ type: "timing", delay: 380, duration: 400 }}
              className="items-center mt-8"
            >
              <Text className="text-[13px] font-medium text-slate-400">
                Don't have an account?{" "}
                <Text className="text-green-500 font-bold">Request Access</Text>
              </Text>
            </MotiView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
