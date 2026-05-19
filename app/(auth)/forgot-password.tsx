// ============================================================
// app/(auth)/forgot-password.tsx
//
// Flow:
//   1. User picks role + enters email → POST /auth/forgot-password
//   2. Backend rate-limits (3 req/hr), generates token, emails link
//   3. Always shows same success UI regardless of whether
//      email exists (prevents enumeration — matches backend)
//
// Styling  : NativeWind v4 — pixel-matched to login.tsx
// Animation: Moti
// Haptics  : expo-haptics
// Toast    : react-native-toast-message
// ============================================================

import { useState, useCallback } from "react";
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
import {
  Mail,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { forgotPasswordApi } from "@/apis/auth.apis";
import type { UserRole } from "@/type/auth.type";

const ICON_COLOR = {
  default: "#94A3B8",
  focused: "#4F46E5",
  error: "#EF4444",
} as const;

// ─────────────────────────────────────────────────────────────
// MedicalLogo — same as login.tsx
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
// RolePill — identical to login.tsx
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
// InputField — email variant, identical structure to login.tsx
// ─────────────────────────────────────────────────────────────
function InputField({
  placeholder,
  value,
  onChangeText,
  hasError = false,
  shakeKey = 0,
}: {
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  hasError?: boolean;
  shakeKey?: number;
}) {
  const [focused, setFocused] = useState(false);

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
        <Mail size={18} color={iconColor} strokeWidth={2} />
        <TextInput
          className="flex-1 text-[15px] font-medium text-slate-900"
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          value={value}
          onChangeText={onChangeText}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </MotiView>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ErrorBanner — identical to login.tsx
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
// SuccessCard
// Always shown after submit — backend never reveals whether
// the email exists (enumeration-safe)
// ─────────────────────────────────────────────────────────────
function SuccessCard({ onBack }: { onBack: () => void }) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.92, translateY: 20 }}
      animate={{ opacity: 1, scale: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 18, stiffness: 220 }}
      className="items-center px-2 mt-2"
    >
      <MotiView
        from={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", delay: 120, damping: 14, stiffness: 200 }}
        className="w-20 h-20 rounded-full bg-green-50 items-center justify-center mb-6"
      >
        <CheckCircle2 size={38} color="#22C55E" strokeWidth={2} />
      </MotiView>

      <Text className="text-[22px] font-extrabold text-slate-900 mb-3 text-center">
        Check your inbox
      </Text>
      <Text className="text-sm font-medium text-slate-400 text-center leading-6 mb-8">
        If an account with that email exists,{"\n"}we've sent a reset link. It
        expires in <Text className="text-slate-600 font-bold">15 minutes</Text>.
      </Text>

      <View className="w-full bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8">
        <Text className="text-[13px] font-semibold text-amber-700 leading-5">
          💡 Didn't receive it? Check your spam folder. You can request up to{" "}
          <Text className="font-bold">3 reset emails per hour</Text>.
        </Text>
      </View>

      <Pressable onPress={onBack} className="active:scale-[0.97] w-full">
        <MotiView
          animate={{ backgroundColor: "#22C55E" }}
          className="h-14 rounded-2xl items-center justify-center"
        >
          <Text className="text-white text-base font-bold tracking-[0.2px]">
            Back to Sign In
          </Text>
        </MotiView>
      </Pressable>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ForgotPasswordScreen
// ─────────────────────────────────────────────────────────────
export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("student");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [emailShake, setEmailShake] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleRoleSwitch = (r: UserRole) => {
    setRole(r);
    setApiError(null);
    Haptics.selectionAsync();
  };

  const handleSubmit = useCallback(async () => {
    setApiError(null);
    setEmailError(false);

    if (!email.trim()) {
      setEmailError(true);
      setEmailShake((k) => k + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        type: "error",
        text1: "Email required",
        text2: "Please enter your email address.",
      });
      return;
    }

    setIsBusy(true);
    try {
      await forgotPasswordApi({ email: email.trim(), role });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSubmitted(true);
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

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setApiError(message);
      Toast.show({
        type: "error",
        text1: status ? `Error ${status}` : "Request failed",
        text2: message,
      });
    } finally {
      setIsBusy(false);
    }
  }, [email, role]);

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
            {/* ── Logo — same as login ──────────────────────── */}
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

            {/* ── Back button ───────────────────────────────── */}
            {!submitted && (
              <MotiView
                from={{ opacity: 0, translateX: -12 }}
                animate={{ opacity: 1, translateX: 0 }}
                transition={{ type: "spring", delay: 80, damping: 20 }}
                className="mb-5"
              >
                <Pressable
                  onPress={() => router.back()}
                  hitSlop={12}
                  className="flex-row items-center gap-1.5 self-start"
                >
                  <ArrowLeft size={18} color="#64748B" strokeWidth={2.2} />
                  <Text className="text-[14px] font-semibold text-slate-500">
                    Back
                  </Text>
                </Pressable>
              </MotiView>
            )}

            {/* ── Heading — same rhythm as login ───────────── */}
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
                {submitted ? "Email Sent!" : "Forgot Password?"}
              </Text>
              {!submitted && (
                <Text className="text-sm font-medium text-slate-400 text-center leading-5">
                  Enter your email and we'll send{"\n"}a reset link to your
                  inbox.
                </Text>
              )}
            </MotiView>

            {/* ── Success state ─────────────────────────────── */}
            {submitted ? (
              <SuccessCard onBack={() => router.back()} />
            ) : (
              <>
                {/* ── Role Tabs — identical to login ─────────── */}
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

                {/* ── Error Banner ───────────────────────────── */}
                {apiError ? <ErrorBanner message={apiError} /> : null}

                {/* ── Email input ────────────────────────────── */}
                <MotiView
                  from={{ opacity: 0, translateY: 14 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: "spring", delay: 200, damping: 20 }}
                  className="mb-7"
                >
                  <InputField
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={(t) => {
                      setEmail(t);
                      setEmailError(false);
                      if (apiError) setApiError(null);
                    }}
                    hasError={emailError}
                    shakeKey={emailShake}
                  />
                </MotiView>

                {/* ── Submit button — same as login ──────────── */}
                <MotiView
                  from={{ opacity: 0, translateY: 12 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: "spring", delay: 300, damping: 20 }}
                >
                  <Pressable
                    onPress={handleSubmit}
                    disabled={isBusy}
                    className="active:scale-[0.97]"
                  >
                    <MotiView
                      animate={{
                        backgroundColor: isBusy ? "#4ADE80" : "#22C55E",
                      }}
                      transition={{ type: "timing", duration: 160 }}
                      className="h-14 rounded-2xl items-center justify-center"
                    >
                      {isBusy ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text className="text-white text-base font-bold tracking-[0.2px]">
                          Send Reset Link
                        </Text>
                      )}
                    </MotiView>
                  </Pressable>
                </MotiView>

                {/* ── Footer note ────────────────────────────── */}
                <MotiView
                  from={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ type: "timing", delay: 380, duration: 400 }}
                  className="items-center mt-8"
                >
                  <Text className="text-[13px] font-medium text-slate-400">
                    Max{" "}
                    <Text className="text-slate-500 font-bold">
                      3 reset emails
                    </Text>{" "}
                    per hour per address
                  </Text>
                </MotiView>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
