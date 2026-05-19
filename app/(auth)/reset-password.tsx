// ============================================================
// app/(auth)/reset-password.tsx
//
// Flow:
//   1. User taps link in email → deep link opens app
//      URL: yourapp://reset-password?token=<hex>
//   2. Screen reads `token` from useLocalSearchParams()
//   3. POST /auth/reset-password  { token, newPassword }
//      Backend: atomic GET+DEL from Redis → prevents replay
//      On success → navigate to login
//      On fail    → token expired/used → show error + link back
//
// Styling  : NativeWind v4
// Animation: Moti
// Haptics  : expo-haptics
// Toast    : react-native-toast-message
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
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Link,
} from "lucide-react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { resetPasswordApi } from "@/apis/auth.apis";

// ── Icon colours ──────────────────────────────────────────────
const ICON_COLOR = {
  default: "#94A3B8",
  focused: "#4F46E5",
  error: "#EF4444",
  eye: "#CBD5E1",
} as const;

// ─────────────────────────────────────────────────────────────
// PasswordField
// ─────────────────────────────────────────────────────────────
function PasswordField({
  placeholder,
  value,
  onChangeText,
  hasError = false,
  shakeKey = 0,
  returnKeyType,
  onSubmitEditing,
  inputRef,
}: {
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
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
        <Lock size={18} color={iconColor} strokeWidth={2} />
        <TextInput
          ref={inputRef}
          className="flex-1 text-[15px] font-medium text-slate-900"
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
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
// InvalidTokenCard
// Shown when token param is missing or backend rejects it
// ─────────────────────────────────────────────────────────────
function InvalidTokenCard({ onBack }: { onBack: () => void }) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.92, translateY: 20 }}
      animate={{ opacity: 1, scale: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 18, stiffness: 220 }}
      className="items-center px-2 mt-4"
    >
      <View className="w-20 h-20 rounded-full bg-red-50 items-center justify-center mb-6">
        <Link size={36} color="#EF4444" strokeWidth={2} />
      </View>
      <Text className="text-[22px] font-extrabold text-slate-900 mb-3 text-center">
        Link Expired
      </Text>
      <Text className="text-sm font-medium text-slate-400 text-center leading-6 mb-8">
        This reset link is invalid or has already been used.{"\n"}
        Links expire after{" "}
        <Text className="text-slate-600 font-bold">15 minutes</Text>.
      </Text>
      <Pressable onPress={onBack} className="active:scale-[0.97] w-full">
        <View className="h-14 rounded-2xl bg-green-500 items-center justify-center">
          <Text className="text-white text-base font-bold tracking-[0.2px]">
            Request a New Link
          </Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// SuccessCard — shown after password is reset
// ─────────────────────────────────────────────────────────────
function SuccessCard({ onLogin }: { onLogin: () => void }) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.92, translateY: 20 }}
      animate={{ opacity: 1, scale: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 18, stiffness: 220 }}
      className="items-center px-2 mt-4"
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
        Password Reset!
      </Text>
      <Text className="text-sm font-medium text-slate-400 text-center leading-6 mb-8">
        Your password has been updated.{"\n"}
        You can now sign in with your new password.
      </Text>

      <Pressable onPress={onLogin} className="active:scale-[0.97] w-full">
        <View className="h-14 rounded-2xl bg-green-500 items-center justify-center">
          <Text className="text-white text-base font-bold tracking-[0.2px]">
            Sign In
          </Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// Strength bar
// ─────────────────────────────────────────────────────────────
function strengthOf(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  if (pw.length === 0) return { score: 0, label: "", color: "#E2E8F0" };
  if (pw.length < 6) return { score: 1, label: "Too short", color: "#EF4444" };
  if (pw.length < 8) return { score: 2, label: "Weak", color: "#F97316" };
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const extras = [hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (extras === 3) return { score: 4, label: "Strong", color: "#22C55E" };
  if (extras >= 1) return { score: 3, label: "Good", color: "#84CC16" };
  return { score: 2, label: "Weak", color: "#F97316" };
}

function StrengthBar({ password }: { password: string }) {
  const { score, label, color } = strengthOf(password);
  if (!password) return null;

  return (
    <MotiView
      from={{ opacity: 0, translateY: -4 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 200 }}
      className="mt-2 mb-1"
    >
      <View className="flex-row gap-1.5 mb-1">
        {[1, 2, 3, 4].map((n) => (
          <MotiView
            key={n}
            animate={{ backgroundColor: n <= score ? color : "#E2E8F0" }}
            transition={{ type: "timing", duration: 220 }}
            style={{ flex: 1, height: 3, borderRadius: 4 }}
          />
        ))}
      </View>
      <Text style={{ fontSize: 11, fontWeight: "600", color }}>{label}</Text>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ResetPasswordScreen
// ─────────────────────────────────────────────────────────────
export default function ResetPasswordScreen() {
  const router = useRouter();

  // token arrives via deep link: yourapp://reset-password?token=<hex>
  const { token } = useLocalSearchParams<{ token: string }>();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newError, setNewError] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [newShake, setNewShake] = useState(0);
  const [confirmShake, setConfirmShake] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  // true when backend explicitly rejects the token (expired / replayed)
  const [tokenInvalid, setTokenInvalid] = useState(!token);

  const confirmRef = useRef<TextInput>(null);

  const handleSubmit = useCallback(async () => {
    setApiError(null);
    setNewError(false);
    setConfirmError(false);

    // ── Client-side validation ──────────────────────────────
    if (!newPassword) {
      setNewError(true);
      setNewShake((k) => k + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        type: "error",
        text1: "Password required",
        text2: "Enter your new password.",
      });
      return;
    }

    const { score } = strengthOf(newPassword);
    if (score < 2) {
      setNewError(true);
      setNewShake((k) => k + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        type: "error",
        text1: "Password too short",
        text2: "Use at least 6 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setConfirmError(true);
      setConfirmShake((k) => k + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        type: "error",
        text1: "Passwords don't match",
        text2: "Both fields must be identical.",
      });
      return;
    }

    setIsBusy(true);
    try {
      // POST /api/auth/reset-password  { token, newPassword }
      // role is NOT sent — backend reads it from Redis token payload
      await resetPasswordApi({ token: token!, newPassword });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.show({
        type: "success",
        text1: "Password updated!",
        text2: "You can now sign in.",
      });
      setSucceeded(true);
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

      // 400 with "invalid or has already been used" → expired/replayed token
      if (
        status === 400 &&
        (message.toLowerCase().includes("invalid") ||
          message.toLowerCase().includes("already been used"))
      ) {
        setTokenInvalid(true);
      } else {
        setApiError(message);
      }

      Toast.show({
        type: "error",
        text1: status ? `Error ${status}` : "Reset failed",
        text2: message,
      });
    } finally {
      setIsBusy(false);
    }
  }, [newPassword, confirmPassword, token]);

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
          <View className="flex-1 px-6 pt-6 pb-10">
            {/* ── Back button ──────────────────────────────── */}
            {!succeeded && !tokenInvalid && (
              <MotiView
                from={{ opacity: 0, translateX: -12 }}
                animate={{ opacity: 1, translateX: 0 }}
                transition={{ type: "spring", delay: 40, damping: 20 }}
              >
                <Pressable
                  onPress={() => router.back()}
                  hitSlop={12}
                  className="flex-row items-center gap-1.5 mb-8 self-start"
                >
                  <ArrowLeft size={18} color="#64748B" strokeWidth={2.2} />
                  <Text className="text-[14px] font-semibold text-slate-500">
                    Back
                  </Text>
                </Pressable>
              </MotiView>
            )}

            {/* ── Token invalid state ───────────────────────── */}
            {tokenInvalid ? (
              <InvalidTokenCard
                onBack={() => router.replace("/(auth)/forgot-password" as any)}
              />
            ) : succeeded ? (
              /* ── Success state ─────────────────────────────── */
              <SuccessCard onLogin={() => router.replace("/(auth)/login")} />
            ) : (
              /* ── Form ──────────────────────────────────────── */
              <>
                {/* Heading */}
                <MotiView
                  from={{ opacity: 0, translateY: 16 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: "spring", delay: 80, damping: 20 }}
                  className="mb-8"
                >
                  <View className="w-14 h-14 rounded-2xl bg-indigo-50 items-center justify-center mb-5">
                    <ShieldCheck size={24} color="#4F46E5" strokeWidth={2} />
                  </View>
                  <Text className="text-[26px] font-extrabold text-slate-900 mb-2">
                    New Password
                  </Text>
                  <Text className="text-sm font-medium text-slate-400 leading-5">
                    Choose a strong password.{"\n"}
                    This link can only be used once.
                  </Text>
                </MotiView>

                {/* Error banner */}
                {apiError ? <ErrorBanner message={apiError} /> : null}

                {/* Inputs */}
                <MotiView
                  from={{ opacity: 0, translateY: 14 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: "spring", delay: 140, damping: 20 }}
                  className="gap-3 mb-7"
                >
                  <View>
                    <PasswordField
                      placeholder="New password"
                      value={newPassword}
                      onChangeText={(t) => {
                        setNewPassword(t);
                        setNewError(false);
                        if (apiError) setApiError(null);
                      }}
                      hasError={newError}
                      shakeKey={newShake}
                      returnKeyType="next"
                      onSubmitEditing={() => confirmRef.current?.focus()}
                    />
                    <StrengthBar password={newPassword} />
                  </View>

                  <PasswordField
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChangeText={(t) => {
                      setConfirmPassword(t);
                      setConfirmError(false);
                    }}
                    hasError={confirmError}
                    shakeKey={confirmShake}
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    inputRef={confirmRef}
                  />
                </MotiView>

                {/* Submit */}
                <MotiView
                  from={{ opacity: 0, translateY: 12 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: "spring", delay: 200, damping: 20 }}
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
                          Reset Password
                        </Text>
                      )}
                    </MotiView>
                  </Pressable>
                </MotiView>

                {/* One-time use note */}
                <MotiView
                  from={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ type: "timing", delay: 300, duration: 400 }}
                  className="items-center mt-6"
                >
                  <Text className="text-[12px] font-medium text-slate-300 text-center">
                    Link expires 15 min after the email was sent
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
