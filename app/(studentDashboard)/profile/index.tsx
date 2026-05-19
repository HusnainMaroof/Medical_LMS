/**
 * app/(studentDashboard)/profile/index.tsx
 *
 * Rules:
 *  - NativeWind v4: className on every RN primitive
 *  - Moti: from/animate/transition are JS props, never className
 *  - inline style={} ONLY for:
 *      • iOS shadow (Platform.select)
 *      • Moti animate/from/transition values
 *      • Truly dynamic hex colors computed at runtime (accent+opacity trick)
 *  - No Dimensions.get() at module level
 *  - No `as any` casts — typed axios error extraction
 *  - Each password field has its own visibility toggle state
 *  - Logout: logoutApi → clearAllStudentStorage → wipeStudent → clearAuth
 *    RouteGuard handles navigation — no router.replace() here
 */

import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import {
  Mail,
  Hash,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  BookOpen,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  LogOut,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  CreditCard,
} from "lucide-react-native";

import { useStudentStore } from "@/store/student.store";
import { useAuthStore } from "@/store/auth.store";
import { logoutApi } from "@/apis/auth.apis";
import { clearAllStudentStorage } from "@/utils/storage";
// Fix: correct filename is useStudentQuery.ts, not useStdQuery.ts
import { useChangePassword, useStudentProfile } from "@/hooks/useStdQuery";

// ─────────────────────────────────────────────────────────────
// Icon color constants — Lucide needs raw hex, not className
// ─────────────────────────────────────────────────────────────
const IC = {
  indigo: "#6366F1",
  cyan: "#06B6D4",
  amber: "#F59E0B",
  green: "#10B981",
  red: "#EF4444",
  muted: "#9CA3AF",
  white: "#FFFFFF",
} as const;

// ─────────────────────────────────────────────────────────────
// Typed axios error extraction — replaces `as any`
// ─────────────────────────────────────────────────────────────
interface AxiosLike {
  response?: { data?: { message?: string } };
  message?: string;
}

function extractMessage(err: unknown): string {
  const e = err as AxiosLike;
  return e?.response?.data?.message ?? e?.message ?? "Something went wrong.";
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function initials(name: string): string {
  return name
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

// ─────────────────────────────────────────────────────────────
// LogoutOverlay
// Blocks interaction during the async logoutApi() call.
// Uses Modal (always renders above everything, no z-index fight).
// ─────────────────────────────────────────────────────────────
function LogoutOverlay({ visible }: { visible: boolean }) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
    >
      <View className="flex-1 bg-black/50 items-center justify-center">
        <MotiView
          from={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", damping: 18, stiffness: 220 }}
          // Shadow must be inline — NativeWind doesn't expose iOS shadow props
          style={Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.18,
              shadowRadius: 20,
            },
          })}
          className="bg-white rounded-3xl px-9 py-8 items-center w-56 elevation-xl"
        >
          <ActivityIndicator size="large" color={IC.indigo} />
          <Text className="text-gray-900 font-bold text-[15px] mt-4">
            Signing out…
          </Text>
          <Text className="text-gray-400 text-xs mt-1 text-center">
            Clearing your session
          </Text>
        </MotiView>
      </View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────
// InfoGridCard
// 2×2 grid — flex layout, no Dimensions.get()
// accent is a raw hex — used for icon bg tint (hex+"18" trick)
// that dynamic concatenation must stay inline
// ─────────────────────────────────────────────────────────────
interface InfoGridCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
  index?: number;
}

function InfoGridCard({
  icon,
  label,
  value,
  accent,
  index = 0,
}: InfoGridCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 320, delay: index * 70 }}
      // flex: 1 + minWidth forces 2-column wrap without Dimensions
      // "~45%" = slightly less than half to account for gap
      style={{ width: "47%", flexShrink: 0 }}
    >
      <View
        style={Platform.select({
          ios: {
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
          },
        })}
        className="bg-white rounded-[20px] p-4 elevation-sm"
      >
        {/* Dynamic opacity bg can't be a NW class — accent is runtime hex */}
        <View
          style={{ backgroundColor: accent + "18" }}
          className="w-[38px] h-[38px] rounded-xl items-center justify-center mb-3"
        >
          {icon}
        </View>
        <Text className="text-gray-400 text-[11px] font-semibold mb-1 tracking-wide">
          {label}
        </Text>
        <Text
          className="text-gray-900 text-[13px] font-bold leading-[18px]"
          numberOfLines={2}
        >
          {value}
        </Text>
      </View>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// EnrollmentCard
// Left border color is dynamic (paid=green / unpaid=amber)
// ─────────────────────────────────────────────────────────────
interface EnrollmentCardProps {
  batchName: string;
  paymentStatus: "paid" | "unpaid";
  index: number;
}

function EnrollmentCard({
  batchName,
  paymentStatus,
  index,
}: EnrollmentCardProps) {
  const isPaid = paymentStatus === "paid";
  const color = isPaid ? IC.green : IC.amber;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 320, delay: index * 70 }}
      className="mb-2"
    >
      <View
        style={[
          // borderLeftColor is dynamic — must stay inline
          { borderLeftWidth: 4, borderLeftColor: color },
          Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
            },
          }),
        ]}
        className="bg-white rounded-2xl px-4 py-3.5 flex-row items-center elevation-xs"
      >
        {/* Icon bg tint — dynamic hex, must be inline */}
        <View
          style={{ backgroundColor: color + "18" }}
          className="w-9 h-9 rounded-[10px] items-center justify-center mr-3"
        >
          <BookOpen size={18} color={color} />
        </View>

        <View className="flex-1">
          <Text
            className="text-gray-900 text-[13px] font-semibold mb-0.5"
            numberOfLines={2}
          >
            {batchName}
          </Text>
          <View className="flex-row items-center gap-1">
            <CreditCard size={11} color={color} />
            <Text style={{ color }} className="text-[11px] font-bold">
              {isPaid ? "Paid" : "Unpaid"}
            </Text>
          </View>
        </View>
      </View>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// SectionTitle
// ─────────────────────────────────────────────────────────────
function SectionTitle({ title }: { title: string }) {
  return (
    <Text className="text-gray-900 text-[15px] font-bold mb-3 mt-6">
      {title}
    </Text>
  );
}

// ─────────────────────────────────────────────────────────────
// PasswordField
// Each field gets its own show/hide state — shared state was a bug
// ─────────────────────────────────────────────────────────────
interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

function PasswordField({ label, value, onChange }: PasswordFieldProps) {
  const [show, setShow] = useState(false);

  return (
    <View className="mb-3">
      <Text className="text-gray-400 text-[11px] font-semibold mb-1.5 tracking-wide">
        {label}
      </Text>
      <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
        <TextInput
          className="flex-1 text-gray-900 text-sm p-0"
          value={value}
          onChangeText={onChange}
          secureTextEntry={!show}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={IC.muted}
          placeholder="••••••••"
        />
        <TouchableOpacity
          onPress={() => setShow((v) => !v)}
          className="ml-2"
          hitSlop={8}
        >
          {show ? (
            <EyeOff size={16} color={IC.muted} />
          ) : (
            <Eye size={16} color={IC.muted} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// ChangePasswordForm
// ─────────────────────────────────────────────────────────────
function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState("");

  const { mutate, isPending, isSuccess, isError, error, reset } =
    useChangePassword();

  const handleSubmit = () => {
    setLocalError("");
    reset();

    if (!current || !next || !confirm) {
      setLocalError("All fields are required.");
      return;
    }
    if (next.length < 8) {
      setLocalError("New password must be at least 8 characters.");
      return;
    }
    if (next !== confirm) {
      setLocalError("Passwords do not match.");
      return;
    }

    mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          setCurrent("");
          setNext("");
          setConfirm("");
        },
      },
    );
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: -8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 300 }}
      style={Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
        },
      })}
      className="bg-white rounded-2xl p-4 mb-2 elevation-xs"
    >
      <PasswordField
        label="Current password"
        value={current}
        onChange={setCurrent}
      />
      <PasswordField label="New password" value={next} onChange={setNext} />
      <PasswordField
        label="Confirm new password"
        value={confirm}
        onChange={setConfirm}
      />

      {/* Error banner */}
      {(localError || isError) && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 200 }}
          className="flex-row items-center gap-2 bg-red-50 rounded-xl px-3 py-2.5 mt-1 mb-1"
        >
          <AlertCircle size={14} color={IC.red} />
          <Text className="text-red-500 text-xs flex-1">
            {localError || extractMessage(error)}
          </Text>
        </MotiView>
      )}

      {/* Success banner */}
      {isSuccess && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 200 }}
          className="flex-row items-center gap-2 bg-emerald-50 rounded-xl px-3 py-2.5 mt-1 mb-1"
        >
          <CheckCircle2 size={14} color={IC.green} />
          <Text className="text-emerald-600 text-xs">
            Password changed successfully.
          </Text>
        </MotiView>
      )}

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={isPending}
        className="bg-indigo-500 rounded-xl py-3.5 mt-4 items-center active:opacity-80"
        style={{ opacity: isPending ? 0.7 : 1 }}
      >
        {isPending ? (
          <ActivityIndicator size="small" color={IC.white} />
        ) : (
          <Text className="text-white text-sm font-bold">Update password</Text>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ProfileScreen — main export
// ─────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const { data: profile, isLoading, isError, refetch } = useStudentProfile();

  const wipeStudent = useStudentStore((s) => s.wipe);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  // ── Logout ────────────────────────────────────────────────────────────────
  //
  // Execution order:
  //   1. setLoggingOut(true)       — show overlay, block interaction
  //   2. logoutApi()               — tell server to invalidate refresh token
  //                                  catch: offline or expired = still proceed
  //   3. clearAllStudentStorage()  — wipe MMKV: completed/downloaded/progress
  //   4. wipeStudent()             — wipe Zustand student store + student-store MMKV
  //   5. clearAuth()               — user=null in Zustand + wipes tokens from MMKV
  //                                  RouteGuard detects user=null → navigates to login
  //   6. setLoggingOut(false)      — release overlay (component may already be gone)
  //
  // No router.replace() here — RouteGuard owns navigation.
  // This prevents the double-navigation race condition.

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          setLoggingOut(true);
          try {
            await logoutApi();
          } catch {
            // Network offline or token already expired — proceed anyway
          } finally {
            clearAllStudentStorage(); // sync
            wipeStudent(); // sync
            clearAuth(); // sync — triggers RouteGuard
            setLoggingOut(false); // safe even if component unmounts
          }
        },
      },
    ]);
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center">
        <ActivityIndicator size="large" color={IC.indigo} />
        <Text className="text-gray-400 text-[13px] mt-3">Loading profile…</Text>
      </SafeAreaView>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError || !profile) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center px-8">
        <AlertCircle size={40} color={IC.red} />
        <Text className="text-gray-700 text-[15px] font-semibold mt-3 text-center">
          Could not load profile
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          className="flex-row items-center gap-2 mt-5 bg-indigo-500 px-5 py-2.5 rounded-full"
        >
          <RefreshCw size={15} color={IC.white} />
          <Text className="text-white text-[13px] font-semibold">Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isActive = profile.status === "active";

  // Info grid data — icon color is dynamic per card, must pass as prop
  const infoCards = [
    {
      icon: <Hash size={17} color={IC.indigo} />,
      label: "Student Code",
      value: profile.studentCode,
      accent: IC.indigo,
    },
    {
      icon: <Mail size={17} color={IC.cyan} />,
      label: "Email",
      value: profile.email,
      accent: IC.cyan,
    },
    {
      icon: <Calendar size={17} color={IC.amber} />,
      label: "Member Since",
      value: formatDate(profile.createdAt),
      accent: IC.amber,
    },
    {
      icon: isActive ? (
        <ShieldCheck size={17} color={IC.green} />
      ) : (
        <ShieldAlert size={17} color={IC.red} />
      ),
      label: "Status",
      value: isActive ? "Active" : "Suspended",
      accent: isActive ? IC.green : IC.red,
    },
  ] as const;

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <LogoutOverlay visible={loggingOut} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Avatar hero ──────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "timing", duration: 400 }}
          className="items-center pt-8 pb-7 px-5 bg-white"
        >
          {/* Avatar circle — bg color is dynamic (active/suspended) */}
          <View
            style={{ backgroundColor: isActive ? IC.indigo : IC.muted }}
            className="w-20 h-20 rounded-full items-center justify-center mb-3"
          >
            <Text className="text-white text-[28px] font-extrabold">
              {initials(profile.fullName)}
            </Text>
          </View>

          <Text className="text-gray-900 text-xl font-bold">
            {profile.fullName}
          </Text>
          <Text className="text-gray-400 text-[13px] mt-0.5">
            {profile.email}
          </Text>

          {/* Status pill — bg and text color are dynamic */}
          <View
            style={{
              backgroundColor: isActive ? IC.green + "18" : IC.red + "18",
            }}
            className="flex-row items-center gap-1.5 mt-2.5 px-3 py-[5px] rounded-full"
          >
            {isActive ? (
              <ShieldCheck size={13} color={IC.green} />
            ) : (
              <ShieldAlert size={13} color={IC.red} />
            )}
            <Text
              style={{ color: isActive ? IC.green : IC.red }}
              className="text-xs font-bold"
            >
              {isActive ? "Active account" : "Suspended"}
            </Text>
          </View>
        </MotiView>

        <View className="px-5">
          {/* ── Account info 2×2 grid ─────────────────────────────── */}
          <SectionTitle title="Account Info" />

          {/*
           * flex-row + flex-wrap + gap achieves the 2-column grid.
           * Each card is 47% wide — no Dimensions.get() needed.
           * The remaining ~6% is distributed as gap between cards.
           */}
          <View className="flex-row flex-wrap gap-[10px]">
            {infoCards.map((card, i) => (
              <InfoGridCard
                key={card.label}
                icon={card.icon}
                label={card.label}
                value={card.value}
                accent={card.accent}
                index={i}
              />
            ))}
          </View>

          {/* ── Enrollments ────────────────────────────────────────── */}
          {profile.enrollments.length > 0 && (
            <>
              <SectionTitle
                title={`Enrollments (${profile.enrollments.length})`}
              />
              {profile.enrollments.map((enr, i) => (
                <EnrollmentCard
                  key={enr.id}
                  batchName={enr.batch.name}
                  paymentStatus={enr.paymentStatus}
                  index={i}
                />
              ))}
            </>
          )}

          {/* ── Security ───────────────────────────────────────────── */}
          <SectionTitle title="Security" />

          {/* Change password toggle row */}
          <TouchableOpacity
            onPress={() => setPasswordOpen((v) => !v)}
            activeOpacity={0.85}
            style={Platform.select({
              ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
              },
            })}
            className="bg-white rounded-2xl px-4 py-3.5 flex-row items-center mb-2 elevation-xs"
          >
            <View className="w-9 h-9 rounded-[10px] bg-indigo-50 items-center justify-center mr-3">
              <Lock size={17} color={IC.indigo} />
            </View>
            <Text className="text-gray-900 text-[13px] font-semibold flex-1">
              Change Password
            </Text>
            {passwordOpen ? (
              <ChevronUp size={18} color={IC.muted} />
            ) : (
              <ChevronDown size={18} color={IC.muted} />
            )}
          </TouchableOpacity>

          {/* Collapsible password form */}
          {passwordOpen && <ChangePasswordForm />}

          {/* ── Logout ─────────────────────────────────────────────── */}
          <View className="mt-6 mb-2">
            <TouchableOpacity
              onPress={handleLogout}
              activeOpacity={0.85}
              className="bg-red-50 border border-red-200 rounded-2xl py-4 flex-row items-center justify-center gap-2.5"
            >
              <LogOut size={18} color={IC.red} />
              <Text className="text-red-500 text-sm font-bold">Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
