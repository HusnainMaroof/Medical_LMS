/**
 * app/(studentDashboard)/profile/index.tsx
 *
 * FIXES:
 *   1. Account Info → 2×2 grid cards
 *   2. Logout order:
 *        logoutApi()  (best-effort, ignore 401)
 *        → clearAllStudentStorage()  (wipe MMKV: completed/downloaded/progress)
 *        → wipeStudent()             (wipe Zustand student store + MMKV student-store)
 *        → clearAuth()               (sets user=null → RouteGuard fires → login)
 *        RouteGuard handles router.replace("/(auth)/login") automatically.
 *        No router.replace() here — avoids double navigation race.
 *   3. LogoutOverlay blocks UI during async logoutApi() call
 *   4. Removed mock data dependency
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
  Dimensions,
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
import { useChangePassword, useStudentProfile } from "@/hooks/useStdQuery";

const CARD_W = (Dimensions.get("window").width - 40 - 10) / 2;

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// ─── LogoutOverlay ────────────────────────────────────────────────────────────

function LogoutOverlay({ visible }: { visible: boolean }) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.55)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MotiView
          from={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", damping: 18, stiffness: 220 }}
          style={{
            backgroundColor: "#fff",
            borderRadius: 24,
            paddingHorizontal: 36,
            paddingVertical: 32,
            alignItems: "center",
            width: 220,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.18,
            shadowRadius: 20,
            elevation: 14,
          }}
        >
          <ActivityIndicator size="large" color="#6366F1" />
          <Text
            style={{
              color: "#111827",
              fontWeight: "700",
              fontSize: 15,
              marginTop: 16,
            }}
          >
            Signing out…
          </Text>
          <Text
            style={{
              color: "#9CA3AF",
              fontSize: 12,
              marginTop: 4,
              textAlign: "center",
            }}
          >
            Clearing your session
          </Text>
        </MotiView>
      </View>
    </Modal>
  );
}

// ─── InfoGridCard ─────────────────────────────────────────────────────────────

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
      style={{
        width: CARD_W,
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: accent + "18",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          color: "#9CA3AF",
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 4,
          letterSpacing: 0.2,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          color: "#111827",
          fontSize: 13,
          fontWeight: "700",
          lineHeight: 18,
        }}
        numberOfLines={2}
      >
        {value}
      </Text>
    </MotiView>
  );
}

// ─── EnrollmentCard ───────────────────────────────────────────────────────────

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
  const color  = isPaid ? "#10B981" : "#F59E0B";

  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 320, delay: index * 70 }}
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 8,
        flexDirection: "row",
        alignItems: "center",
        borderLeftWidth: 4,
        borderLeftColor: color,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: color + "18",
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
        }}
      >
        <BookOpen size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: "#111827",
            fontSize: 13,
            fontWeight: "600",
            marginBottom: 2,
          }}
          numberOfLines={2}
        >
          {batchName}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <CreditCard size={11} color={color} />
          <Text style={{ color, fontSize: 11, fontWeight: "700" }}>
            {isPaid ? "Paid" : "Unpaid"}
          </Text>
        </View>
      </View>
    </MotiView>
  );
}

// ─── SectionTitle ─────────────────────────────────────────────────────────────

function SectionTitle({ title }: { title: string }) {
  return (
    <Text
      style={{
        color: "#111827",
        fontSize: 15,
        fontWeight: "700",
        marginBottom: 12,
        marginTop: 24,
      }}
    >
      {title}
    </Text>
  );
}

// ─── ChangePasswordForm ───────────────────────────────────────────────────────

function ChangePasswordForm() {
  const [current,     setCurrent]     = useState("");
  const [next,        setNext]        = useState("");
  const [confirm,     setConfirm]     = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext,    setShowNext]    = useState(false);
  const [localError,  setLocalError]  = useState("");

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

  const fields = [
    {
      label:      "Current password",
      value:      current,
      setter:     setCurrent,
      show:       showCurrent,
      toggleShow: () => setShowCurrent((v) => !v),
    },
    {
      label:      "New password",
      value:      next,
      setter:     setNext,
      show:       showNext,
      toggleShow: () => setShowNext((v) => !v),
    },
    {
      label:      "Confirm new password",
      value:      confirm,
      setter:     setConfirm,
      show:       showNext,
      toggleShow: () => setShowNext((v) => !v),
    },
  ];

  return (
    <MotiView
      from={{ opacity: 0, translateY: -8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 300 }}
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      {fields.map((field, i) => (
        <View key={field.label} style={{ marginBottom: i < 2 ? 12 : 0 }}>
          <Text
            style={{
              color: "#9CA3AF",
              fontSize: 11,
              fontWeight: "600",
              marginBottom: 6,
            }}
          >
            {field.label}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#F9FAFB",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
          >
            <TextInput
              style={{ flex: 1, color: "#111827", fontSize: 14, padding: 0 }}
              value={field.value}
              onChangeText={field.setter}
              secureTextEntry={!field.show}
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor="#9CA3AF"
              placeholder="••••••••"
            />
            <TouchableOpacity onPress={field.toggleShow} style={{ marginLeft: 8 }}>
              {field.show ? (
                <EyeOff size={16} color="#9CA3AF" />
              ) : (
                <Eye size={16} color="#9CA3AF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {(localError || isError) && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 200 }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: "#FEF2F2",
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginTop: 12,
          }}
        >
          <AlertCircle size={14} color="#EF4444" />
          <Text style={{ color: "#EF4444", fontSize: 12, flex: 1 }}>
            {localError ||
              (error as any)?.response?.data?.message ||
              "Something went wrong."}
          </Text>
        </MotiView>
      )}

      {isSuccess && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 200 }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: "#ECFDF5",
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginTop: 12,
          }}
        >
          <CheckCircle2 size={14} color="#10B981" />
          <Text style={{ color: "#10B981", fontSize: 12 }}>
            Password changed successfully.
          </Text>
        </MotiView>
      )}

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={isPending}
        style={{
          backgroundColor: "#6366F1",
          borderRadius: 12,
          paddingVertical: 13,
          marginTop: 16,
          alignItems: "center",
          opacity: isPending ? 0.7 : 1,
        }}
      >
        {isPending ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={{ color: "#fff", fontSize: 14, fontWeight: "700" }}>
            Update password
          </Text>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loggingOut,   setLoggingOut]   = useState(false);

  const { data: profile, isLoading, isError, refetch } = useStudentProfile();

  const wipeStudent = useStudentStore((s) => s.wipe);
  const clearAuth   = useAuthStore((s) => s.clearAuth);

  // ── Logout ──────────────────────────────────────────────────────────────────
  //
  // Order matters:
  //   1. Show overlay immediately (blocks interaction)
  //   2. logoutApi()              — tell server to invalidate refresh token
  //                                 ignore errors (network offline = still logout)
  //   3. clearAllStudentStorage() — wipe MMKV: completed/downloaded/progress
  //   4. wipeStudent()            — wipe Zustand student store + student-store MMKV
  //   5. clearAuth()              — sets user=null in Zustand + removes tokens from MMKV
  //                                 RouteGuard detects user=null → router.replace("/(auth)/login")
  //   6. setLoggingOut(false)     — overlay hides (component may already be unmounted)
  //
  // NO router.replace() here — RouteGuard handles it.
  // This avoids the race condition where our replace and RouteGuard's replace conflict.

  const handleLogout = () => {
    Alert.alert(
      "Log out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log out",
          style: "destructive",
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logoutApi(); // POST /api/auth/logout — best effort
            } catch {
              // Network offline or token already expired — continue logout anyway
            } finally {
              clearAllStudentStorage(); // wipe all 3 MMKV stores (sync)
              wipeStudent();            // wipe Zustand + student-store MMKV (sync)
              clearAuth();              // user = null → RouteGuard fires (sync)
              // Don't setLoggingOut(false) — component unmounts when RouteGuard
              // navigates. Setting state on unmounted component is harmless in
              // React Native but we avoid it for cleanliness.
            }
          },
        },
      ],
    );
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "#F9FAFB", alignItems: "center", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={{ color: "#9CA3AF", fontSize: 13, marginTop: 12 }}>
          Loading profile…
        </Text>
      </SafeAreaView>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (isError || !profile) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "#F9FAFB", alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}
      >
        <AlertCircle size={40} color="#EF4444" />
        <Text
          style={{ color: "#374151", fontSize: 15, fontWeight: "600", marginTop: 12, textAlign: "center" }}
        >
          Could not load profile
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginTop: 20,
            backgroundColor: "#6366F1",
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 99,
          }}
        >
          <RefreshCw size={15} color="#fff" />
          <Text style={{ color: "#fff", fontSize: 13, fontWeight: "600" }}>
            Retry
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isActive = profile.status === "active";

  const infoCards = [
    {
      icon:   <Hash size={17} color="#6366F1" />,
      label:  "Student Code",
      value:  profile.studentCode,
      accent: "#6366F1",
    },
    {
      icon:   <Mail size={17} color="#06B6D4" />,
      label:  "Email",
      value:  profile.email,
      accent: "#06B6D4",
    },
    {
      icon:   <Calendar size={17} color="#F59E0B" />,
      label:  "Member Since",
      value:  formatDate(profile.createdAt),
      accent: "#F59E0B",
    },
    {
      icon: isActive
        ? <ShieldCheck size={17} color="#10B981" />
        : <ShieldAlert size={17} color="#EF4444" />,
      label:  "Status",
      value:  isActive ? "Active" : "Suspended",
      accent: isActive ? "#10B981" : "#EF4444",
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <LogoutOverlay visible={loggingOut} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Avatar hero ───────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "timing", duration: 400 }}
          style={{
            alignItems: "center",
            paddingTop: 32,
            paddingBottom: 28,
            paddingHorizontal: 20,
            backgroundColor: "#fff",
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: isActive ? "#6366F1" : "#9CA3AF",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800" }}>
              {initials(profile.fullName)}
            </Text>
          </View>

          <Text style={{ color: "#111827", fontSize: 20, fontWeight: "700" }}>
            {profile.fullName}
          </Text>
          <Text style={{ color: "#9CA3AF", fontSize: 13, marginTop: 2 }}>
            {profile.email}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 10,
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 99,
              backgroundColor: isActive ? "#10B981" + "15" : "#EF4444" + "15",
            }}
          >
            {isActive ? (
              <ShieldCheck size={13} color="#10B981" />
            ) : (
              <ShieldAlert size={13} color="#EF4444" />
            )}
            <Text
              style={{
                color: isActive ? "#10B981" : "#EF4444",
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {isActive ? "Active account" : "Suspended"}
            </Text>
          </View>
        </MotiView>

        <View style={{ paddingHorizontal: 20 }}>
          {/* ── Account info grid ─────────────────────────────────────── */}
          <SectionTitle title="Account Info" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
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

          {/* ── Enrollments ─────────────────────────────────────────────── */}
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

          {/* ── Security ────────────────────────────────────────────────── */}
          <SectionTitle title="Security" />

          <TouchableOpacity
            onPress={() => setPasswordOpen((v) => !v)}
            activeOpacity={0.85}
            style={{
              backgroundColor: "#fff",
              borderRadius: 16,
              paddingHorizontal: 16,
              paddingVertical: 14,
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#EEF2FF",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Lock size={17} color="#6366F1" />
            </View>
            <Text
              style={{ color: "#111827", fontSize: 13, fontWeight: "600", flex: 1 }}
            >
              Change Password
            </Text>
            {passwordOpen ? (
              <ChevronUp size={18} color="#9CA3AF" />
            ) : (
              <ChevronDown size={18} color="#9CA3AF" />
            )}
          </TouchableOpacity>

          {passwordOpen && <ChangePasswordForm />}

          {/* ── Logout ──────────────────────────────────────────────────── */}
          <View style={{ marginTop: 24, marginBottom: 8 }}>
            <TouchableOpacity
              onPress={handleLogout}
              activeOpacity={0.85}
              style={{
                backgroundColor: "#FEF2F2",
                borderWidth: 1,
                borderColor: "#FECACA",
                borderRadius: 16,
                paddingVertical: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
              }}
            >
              <LogOut size={18} color="#EF4444" />
              <Text style={{ color: "#EF4444", fontSize: 14, fontWeight: "700" }}>
                Log Out
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}