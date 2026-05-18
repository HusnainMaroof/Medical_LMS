// ============================================================
// app/(professor)/students/[studentId].tsx
// FIX: removed STUDENTS mock import from index
//      reads student from useProfessorStudents() cache
//      uses real fields: fullName, studentCode, enrollments
//      also supports updating payment status inline
// ============================================================

import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  ArrowLeft,
  Mail,
  BookOpen,
  Calendar,
  CreditCard,
  Ban,
  CheckCircle2,
  Hash,
  ToggleLeft,
  ToggleRight,
} from "lucide-react-native";
import {
  useProfessorStudents,
  useUpdateEnrollment,
} from "@/hooks/useProfQuery";
import Toast from "react-native-toast-message";

const C = {
  bg: "#F7F8FC",
  card: "#FFFFFF",
  cardBorder: "#F1F5F9",
  green: "#22C55E",
  greenFaint: "#F0FDF4",
  greenBorder: "#86EFAC",
  red: "#EF4444",
  redFaint: "#FEF2F2",
  redBorder: "#FECACA",
  muted: "#94A3B8",
  mutedLight: "#E2E8F0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
};

const AVATAR_COLORS = ["#DCFCE7", "#DBEAFE", "#FEF3C7", "#FCE7F3", "#EDE9FE"];
const AVATAR_TEXT = ["#16A34A", "#2563EB", "#D97706", "#BE185D", "#7C3AED"];

function InfoRow({
  icon,
  label,
  value,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delay: number;
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -14 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 360, delay }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: C.card,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: C.cardBorder,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
        gap: 14,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: C.greenFaint,
          borderWidth: 1,
          borderColor: C.greenBorder,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 11,
            fontWeight: "600",
            color: C.muted,
            marginBottom: 2,
            textTransform: "uppercase",
            letterSpacing: 0.8,
          }}
        >
          {label}
        </Text>
        <Text style={{ fontSize: 15, fontWeight: "700", color: C.textPrimary }}>
          {value}
        </Text>
      </View>
    </MotiView>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function StudentDetail() {
  const { studentId } = useLocalSearchParams<{ studentId: string }>();
  const router = useRouter();
  const [backPressed, setBackPressed] = useState(false);

  // Read from TanStack cache — no extra API call needed
  const { data: students = [], isLoading } = useProfessorStudents();
  const { mutate: updateEnrollment, isPending: toggling } =
    useUpdateEnrollment();

  const student = students.find((s) => s.id === studentId);

  if (isLoading) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: C.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color={C.green} />
      </SafeAreaView>
    );
  }

  if (!student) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: C.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: C.muted, fontSize: 16 }}>Student not found</Text>
      </SafeAreaView>
    );
  }

  const colorIdx = students.indexOf(student) % AVATAR_COLORS.length;
  const initials = student.fullName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const enrollment = student.enrollments?.[0];
  const isPaid = enrollment?.paymentStatus === "paid";

  const handleTogglePayment = () => {
    if (!enrollment?.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newStatus = isPaid ? "unpaid" : "paid";

    updateEnrollment(
      { enrollmentId: enrollment.id, input: { paymentStatus: newStatus } },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Toast.show({
            type: "success",
            text1: `Marked as ${newStatus}`,
            text2: `${student.fullName}'s payment updated`,
          });
        },
        onError: (err: any) => {
          Toast.show({
            type: "error",
            text1: "Update failed",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: 48 }}
        >
          {/* back button */}
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.back();
            }}
            onPressIn={() => setBackPressed(true)}
            onPressOut={() => setBackPressed(false)}
            style={{ marginBottom: 24, alignSelf: "flex-start" }}
          >
            <MotiView
              animate={{ scale: backPressed ? 0.93 : 1 }}
              transition={{ type: "spring", damping: 18, stiffness: 260 }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: C.card,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderWidth: 1,
                borderColor: C.cardBorder,
              }}
            >
              <ArrowLeft size={16} color={C.textPrimary} strokeWidth={2.5} />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: C.textPrimary,
                }}
              >
                Back
              </Text>
            </MotiView>
          </Pressable>

          {/* profile card */}
          <MotiView
            from={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 18, stiffness: 180 }}
            style={{
              backgroundColor: C.card,
              borderRadius: 24,
              padding: 24,
              alignItems: "center",
              borderWidth: 1,
              borderColor: C.cardBorder,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 12,
              elevation: 3,
              marginBottom: 20,
            }}
          >
            {/* avatar */}
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                backgroundColor: AVATAR_COLORS[colorIdx],
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 14,
                shadowColor: AVATAR_TEXT[colorIdx],
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 10,
                elevation: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: AVATAR_TEXT[colorIdx],
                }}
              >
                {initials}
              </Text>
            </View>

            <Text
              style={{
                fontSize: 22,
                fontWeight: "800",
                color: C.textPrimary,
                letterSpacing: -0.4,
                marginBottom: 4,
              }}
            >
              {student.fullName}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: C.muted,
                fontWeight: "500",
                marginBottom: 16,
              }}
            >
              {student.email}
            </Text>

            {/* status badge */}
            <MotiView
              from={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                damping: 14,
                stiffness: 200,
                delay: 180,
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: isPaid ? C.greenFaint : C.redFaint,
                borderWidth: 1.5,
                borderColor: isPaid ? C.greenBorder : C.redBorder,
                borderRadius: 14,
                paddingHorizontal: 18,
                paddingVertical: 10,
                marginBottom: 16,
              }}
            >
              {isPaid ? (
                <CheckCircle2 size={16} color={C.green} strokeWidth={2.5} />
              ) : (
                <Ban size={16} color={C.red} strokeWidth={2.5} />
              )}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "800",
                  color: isPaid ? C.green : C.red,
                }}
              >
                {isPaid ? "Payment Confirmed" : "Payment Pending"}
              </Text>
            </MotiView>

            {/* toggle payment button */}
            {enrollment && (
              <Pressable
                onPress={handleTogglePayment}
                disabled={toggling}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: isPaid ? C.redFaint : C.greenFaint,
                  borderWidth: 1,
                  borderColor: isPaid ? C.redBorder : C.greenBorder,
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                }}
              >
                {toggling ? (
                  <ActivityIndicator
                    size="small"
                    color={isPaid ? C.red : C.green}
                  />
                ) : isPaid ? (
                  <ToggleLeft size={16} color={C.red} strokeWidth={2} />
                ) : (
                  <ToggleRight size={16} color={C.green} strokeWidth={2} />
                )}
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: isPaid ? C.red : C.green,
                  }}
                >
                  {toggling
                    ? "Updating..."
                    : isPaid
                      ? "Mark as Unpaid"
                      : "Mark as Paid"}
                </Text>
              </Pressable>
            )}
          </MotiView>

          {/* info rows */}
          <View style={{ gap: 10 }}>
            <InfoRow
              icon={<Hash size={18} color={C.green} strokeWidth={2} />}
              label="Student Code"
              value={student.studentCode}
              delay={80}
            />
            <InfoRow
              icon={<BookOpen size={18} color={C.green} strokeWidth={2} />}
              label="Batch"
              value={enrollment?.batch?.name ?? "Not enrolled"}
              delay={120}
            />
            <InfoRow
              icon={<Mail size={18} color={C.green} strokeWidth={2} />}
              label="Email"
              value={student.email}
              delay={160}
            />
            <InfoRow
              icon={<Calendar size={18} color={C.green} strokeWidth={2} />}
              label="Joined"
              value={formatDate(student.createdAt)}
              delay={200}
            />
            <InfoRow
              icon={
                isPaid ? (
                  <CreditCard size={18} color={C.green} strokeWidth={2} />
                ) : (
                  <Ban size={18} color={C.red} strokeWidth={2} />
                )
              }
              label="Payment Status"
              value={enrollment?.paymentStatus === "paid" ? "Paid" : "Unpaid"}
              delay={240}
            />
            <InfoRow
              icon={
                <CheckCircle2
                  size={18}
                  color={student.status === "active" ? C.green : C.red}
                  strokeWidth={2}
                />
              }
              label="Account Status"
              value={student.status === "active" ? "Active" : "Suspended"}
              delay={280}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
