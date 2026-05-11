import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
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
} from "lucide-react-native";

// ── import shared data from index ──────────────────────────
import { STUDENTS } from "./index";

// ── tokens ─────────────────────────────────────────────────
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

// ── info row ───────────────────────────────────────────────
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
      from={{ opacity: 0, translateX: -16 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 380, delay }}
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

// ── screen ─────────────────────────────────────────────────
export default function StudentDetail() {
  // ✅ matches the [studentId] filename exactly
  const params = useLocalSearchParams();
  const studentId = params.studentId as string;
  const router = useRouter();
  const [backPressed, setBackPressed] = useState(false);

  const student = STUDENTS.find((s) => s.id === studentId);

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

  const colorIdx = STUDENTS.indexOf(student) % AVATAR_COLORS.length;
  const isPaid = student.paid;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: 48 }}
        >
          {/* ── back button ── */}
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

          {/* ── profile card ── */}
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
                {student.avatar}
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
              {student.name}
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

            {/* paid / unpaid pill */}
            <MotiView
              from={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                damping: 14,
                stiffness: 200,
                delay: 200,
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
          </MotiView>

          {/* ── info rows ── */}
          <View style={{ gap: 10 }}>
            <InfoRow
              icon={<BookOpen size={18} color={C.green} strokeWidth={2} />}
              label="Subject"
              value={student.subject}
              delay={100}
            />
            <InfoRow
              icon={<Mail size={18} color={C.green} strokeWidth={2} />}
              label="Email"
              value={student.email}
              delay={150}
            />
            <InfoRow
              icon={<Calendar size={18} color={C.green} strokeWidth={2} />}
              label="Joined"
              value={student.joinedDate}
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
              value={isPaid ? "Paid" : "Unpaid"}
              delay={250}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
