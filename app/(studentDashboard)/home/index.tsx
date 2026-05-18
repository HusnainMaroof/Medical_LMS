/**
 * app/(studentDashboard)/home/index.tsx
 *
 * REAL DATA — GET /api/student/dashboard via useStudentDashboard hook.
 * Local progress/downloads from MMKV via utils/storage.ts
 *
 * Sections:
 *   1. Header — greeting + student name
 *   2. Stats row — batches, subjects (API)
 *   3. Progress banner — watched + downloaded lecture counts (MMKV)
 *   4. Enrolled batches list — tappable → classes screen
 *   5. Empty / unenrolled state
 *   6. Error state with retry
 */

import React, { useMemo, useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  GraduationCap,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  Layers,
  RefreshCw,
  Download,
  BookOpen,
  PlayCircle,
} from "lucide-react-native";

import {
  getCompletedLectures,
  getDownloadedLectures,
} from "@/utils/storage";
import type { EnrollmentSummary } from "@/type/student.type";
import { useStudentDashboard } from "@/hooks/useStdQuery";

// ─── Palette ─────────────────────────────────────────────────────────────────
const C = {
  bg:       "#F8F9FC",
  surface:  "#FFFFFF",
  border:   "#F0F0F5",
  text:     "#0F0F14",
  sub:      "#6B7280",
  muted:    "#9CA3AF",
  green:    "#22C55E",
  greenBg:  "#F0FDF4",
  indigo:   "#6366F1",
  indigoBg: "#EEF2FF",
  amber:    "#F59E0B",
  amberBg:  "#FFFBEB",
  red:      "#EF4444",
  redBg:    "#FEF2F2",
} as const;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day:   "numeric",
    year:  "numeric",
  });
}

// ─── Stat Pill ────────────────────────────────────────────────────────────────
interface StatPillProps {
  label:   string;
  value:   string | number;
  color:   string;
  bgColor: string;
  icon:    React.ReactNode;
  index:   number;
}

function StatPill({ label, value, color, bgColor, icon, index }: StatPillProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 80 }}
      style={{
        flex: 1,
        marginHorizontal: 4,
        backgroundColor: bgColor,
        borderRadius: 16,
        paddingVertical: 14,
        paddingHorizontal: 10,
        alignItems: "center",
      }}
    >
      <View style={{ marginBottom: 6 }}>{icon}</View>
      <Text style={{ fontSize: 20, fontWeight: "800", color }}>
        {value}
      </Text>
      <Text
        style={{
          fontSize: 11,
          color: C.sub,
          marginTop: 2,
          fontWeight: "500",
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </MotiView>
  );
}

// ─── Progress Banner (MMKV) ───────────────────────────────────────────────────
// Shows only when student has at least one watched or downloaded lecture.
// Data source: MMKV local storage (device-side tracking).
// Refreshes on every screen focus via useFocusEffect in parent.
interface ProgressBannerProps {
  completedCount:  number;
  downloadedCount: number;
}

function ProgressBanner({ completedCount, downloadedCount }: ProgressBannerProps) {
  if (completedCount === 0 && downloadedCount === 0) return null;

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "timing", duration: 400, delay: 100 }}
      style={{
        backgroundColor: C.indigo,
        borderRadius: 22,
        padding: 20,
        marginBottom: 20,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      {/* Label */}
      <View style={{ position: "absolute", top: 12, left: 20 }}>
        <Text
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,0.5)",
            fontWeight: "600",
            letterSpacing: 0.8,
          }}
        >
          YOUR ACTIVITY
        </Text>
      </View>

      {/* Watched */}
      <View style={{ alignItems: "center", flex: 1, marginTop: 14 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: "rgba(255,255,255,0.15)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 6,
          }}
        >
          <PlayCircle size={20} color="#fff" />
        </View>
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#fff" }}>
          {completedCount}
        </Text>
        <Text
          style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", marginTop: 1 }}
        >
          Lectures Watched
        </Text>
      </View>

      {/* Divider */}
      <View
        style={{
          width: 1,
          height: 54,
          backgroundColor: "rgba(255,255,255,0.2)",
          marginHorizontal: 8,
        }}
      />

      {/* Downloaded */}
      <View style={{ alignItems: "center", flex: 1, marginTop: 14 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: "rgba(255,255,255,0.15)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 6,
          }}
        >
          <Download size={20} color="#fff" />
        </View>
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#fff" }}>
          {downloadedCount}
        </Text>
        <Text
          style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", marginTop: 1 }}
        >
          Downloaded
        </Text>
      </View>
    </MotiView>
  );
}

// ─── Enrollment Card ──────────────────────────────────────────────────────────
interface EnrollmentCardProps {
  enrollment: EnrollmentSummary;
  index:      number;
  onPress:    () => void;
}

function EnrollmentCard({ enrollment, index, onPress }: EnrollmentCardProps) {
  const isPaid = enrollment.paymentStatus === "paid";

  return (
    <MotiView
      from={{ opacity: 0, translateX: -16 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 400, delay: index * 100 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.75}
        style={{
          backgroundColor: C.surface,
          borderRadius: 20,
          padding: 18,
          marginBottom: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 3,
          borderWidth: 1,
          borderColor: C.border,
        }}
      >
        {/* Top row */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            marginBottom: 12,
          }}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: C.indigoBg,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <GraduationCap size={22} color={C.indigo} />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{ fontSize: 15, fontWeight: "700", color: C.text }}
              numberOfLines={2}
            >
              {enrollment.batch.name}
            </Text>
            <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
              Enrolled {formatDate(enrollment.enrolledAt)}
            </Text>
          </View>

          <ChevronRight size={18} color={C.muted} style={{ marginTop: 2 }} />
        </View>

        {/* Bottom row */}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginRight: 14,
            }}
          >
            <Layers size={13} color={C.sub} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: C.sub }}>
              {enrollment.batch.totalSubjects}{" "}
              {enrollment.batch.totalSubjects === 1 ? "Subject" : "Subjects"}
            </Text>
          </View>

          {enrollment.batch.isActive && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: C.greenBg,
                borderRadius: 20,
                paddingHorizontal: 8,
                paddingVertical: 3,
                marginRight: 6,
              }}
            >
              <CheckCircle2
                size={11}
                color={C.green}
                style={{ marginRight: 3 }}
              />
              <Text style={{ fontSize: 11, color: C.green, fontWeight: "600" }}>
                Active
              </Text>
            </View>
          )}

          {/* Only show unpaid badge — paid is implied by Active */}
          {!isPaid && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: C.amberBg,
                borderRadius: 20,
                paddingHorizontal: 8,
                paddingVertical: 3,
                marginLeft: "auto",
              }}
            >
              <Clock size={11} color={C.amber} style={{ marginRight: 3 }} />
              <Text
                style={{ fontSize: 11, color: C.amber, fontWeight: "600" }}
              >
                Unpaid
              </Text>
            </View>
          )}
        </View>

        {/* Unpaid warning row */}
        {!isPaid && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: C.amberBg,
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 7,
              marginTop: 10,
            }}
          >
            <AlertCircle
              size={13}
              color={C.amber}
              style={{ marginRight: 6 }}
            />
            <Text
              style={{
                fontSize: 12,
                color: C.amber,
                fontWeight: "500",
                flex: 1,
              }}
            >
              Payment pending — contact your professor to unlock content.
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingTop: 16, paddingBottom: 24 }}>
          <View
            style={{
              width: 100,
              height: 14,
              backgroundColor: "#E5E7EB",
              borderRadius: 7,
              marginBottom: 10,
            }}
          />
          <View
            style={{
              width: 180,
              height: 26,
              backgroundColor: "#E5E7EB",
              borderRadius: 8,
            }}
          />
        </View>
        {[0, 1].map((i) => (
          <View
            key={i}
            style={{
              backgroundColor: C.surface,
              borderRadius: 20,
              padding: 18,
              marginBottom: 12,
              height: 110,
            }}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Error State ──────────────────────────────────────────────────────────────
function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: C.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: C.redBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <AlertCircle size={28} color={C.red} />
      </View>
      <Text
        style={{
          fontSize: 17,
          fontWeight: "700",
          color: C.text,
          marginBottom: 6,
        }}
      >
        Failed to load dashboard
      </Text>
      <Text
        style={{
          fontSize: 13,
          color: C.sub,
          marginBottom: 24,
          textAlign: "center",
          paddingHorizontal: 32,
        }}
      >
        Check your connection and try again.
      </Text>
      <TouchableOpacity
        onPress={onRetry}
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: C.indigo,
          borderRadius: 14,
          paddingHorizontal: 20,
          paddingVertical: 11,
        }}
      >
        <RefreshCw size={15} color="#fff" style={{ marginRight: 7 }} />
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>
          Try Again
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 400 }}
      style={{
        backgroundColor: C.surface,
        borderRadius: 20,
        padding: 32,
        alignItems: "center",
        borderWidth: 1,
        borderColor: C.border,
        borderStyle: "dashed",
      }}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: C.indigoBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 14,
        }}
      >
        <BookOpen size={26} color={C.indigo} />
      </View>
      <Text
        style={{
          fontSize: 15,
          fontWeight: "700",
          color: C.text,
          marginBottom: 6,
        }}
      >
        No Enrollments Yet
      </Text>
      <Text
        style={{ fontSize: 13, color: C.sub, textAlign: "center", lineHeight: 19 }}
      >
        You haven't been enrolled in any batch.{"\n"}Contact your professor to
        get started.
      </Text>
    </MotiView>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();

  // ── API data ─────────────────────────────────────────────────────────────────
  const { data, isLoading, isError, refetch, isRefetching } =
    useStudentDashboard();

  // ── MMKV local state ──────────────────────────────────────────────────────────
  // Re-read from MMKV every time this screen comes into focus.
  // This ensures counts update after the student watches or downloads a lecture
  // in a nested screen and then navigates back to home.
  const [completedCount, setCompletedCount]   = useState(0);
  const [downloadedCount, setDownloadedCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setCompletedCount(getCompletedLectures().size);
      setDownloadedCount(getDownloadedLectures().size);
    }, []),
  );

  // ── Derived API stats ─────────────────────────────────────────────────────────
  const apiStats = useMemo(() => {
    if (!data) return null;
    const totalSubjects = data.enrollments.reduce(
      (sum, e) => sum + (e.batch.totalSubjects ?? 0),
      0,
    );
    return {
      batchCount: data.enrollments.length,
      totalSubjects,
    };
  }, [data]);

  // ── Guards ────────────────────────────────────────────────────────────────────
  if (isLoading && !data) return <LoadingSkeleton />;
  if (isError && !data)   return <ErrorState onRetry={refetch} />;

  const profile     = data?.profile;
  const enrollments = data?.enrollments ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={C.indigo}
            colors={[C.indigo]}
          />
        }
      >
        {/* ── Header ────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          style={{ paddingTop: 16, paddingBottom: 24 }}
        >
          <Text style={{ fontSize: 13, color: C.muted }}>
            {greeting()} 👋
          </Text>
          <Text
            style={{
              fontSize: 24,
              fontWeight: "800",
              color: C.text,
              marginTop: 4,
              letterSpacing: -0.4,
            }}
          >
            {profile?.fullName ?? "Student"}
          </Text>
          {profile?.studentCode ? (
            <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
              #{profile.studentCode}
            </Text>
          ) : null}
        </MotiView>

        {/* ── Stats row (API data) ───────────────────────────────── */}
        {apiStats && (
          <View
            style={{
              flexDirection: "row",
              marginBottom: 16,
              marginHorizontal: -4,
            }}
          >
            <StatPill
              label="Batches"
              value={apiStats.batchCount}
              color={C.indigo}
              bgColor={C.indigoBg}
              icon={<GraduationCap size={18} color={C.indigo} />}
              index={0}
            />
            <StatPill
              label="Subjects"
              value={apiStats.totalSubjects}
              color={C.amber}
              bgColor={C.amberBg}
              icon={<Layers size={18} color={C.amber} />}
              index={1}
            />
          </View>
        )}

        {/* ── Progress banner (MMKV local data) ─────────────────── */}
        {/*
         * Source: MMKV (device-local).
         * completedCount = lectures the student marked as watched.
         * downloadedCount = lectures saved for offline viewing.
         * Hidden when both are 0 (new student, no activity yet).
         * Updates on every screen focus — no API call needed.
         */}
        <ProgressBanner
          completedCount={completedCount}
          downloadedCount={downloadedCount}
        />

        {/* ── Section title ──────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 350, delay: 100 }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <Text
            style={{ fontSize: 16, fontWeight: "700", color: C.text, flex: 1 }}
          >
            My Batches
          </Text>
          {enrollments.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push("/(studentDashboard)/classes")}
            >
              <Text
                style={{ fontSize: 13, color: C.indigo, fontWeight: "600" }}
              >
                See all
              </Text>
            </TouchableOpacity>
          )}
        </MotiView>

        {/* ── Enrollment cards / empty state ────────────────────── */}
        {enrollments.length === 0 ? (
          <EmptyState />
        ) : (
          enrollments.map((enrollment, i) => (
            <EnrollmentCard
              key={enrollment.enrollmentId}
              enrollment={enrollment}
              index={i}
              onPress={() =>
                router.push({
                  pathname: "/(studentDashboard)/classes/[classId]",
                  params: { classId: enrollment.batch.id },
                })
              }
            />
          ))
        )}

        {/* ── Suspended account warning ─────────────────────────── */}
        {profile?.status === "suspended" && (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 350, delay: 200 }}
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              backgroundColor: C.redBg,
              borderRadius: 14,
              padding: 14,
              marginTop: 8,
              borderWidth: 1,
              borderColor: "#FECACA",
            }}
          >
            <AlertCircle
              size={16}
              color={C.red}
              style={{ marginRight: 10, marginTop: 1 }}
            />
            <Text
              style={{ fontSize: 13, color: C.red, flex: 1, lineHeight: 19 }}
            >
              Your account has been suspended. Contact your professor for
              support.
            </Text>
          </MotiView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}