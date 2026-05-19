/**
 * app/(studentDashboard)/home/index.tsx
 *
 * Rules enforced:
 *  - NativeWind v4: className on every RN primitive (View, Text, TouchableOpacity, etc.)
 *  - Moti: MotiView for animations — `from`, `animate`, `transition` are JS props (not className)
 *  - inline style={} ONLY where NativeWind cannot reach:
 *      • Moti animate/from/transition values
 *      • iOS shadow (elevation works via NW on Android)
 *      • truly dynamic values computed at runtime (e.g. flex: someNumber)
 *  - No mixed inline+className on the same property
 *
 * Data sources:
 *  - API  : useStudentDashboard() → GET /api/student/dashboard
 *  - MMKV : getCompletedLectures() / getDownloadedLectures() (device-local, refreshed on focus)
 */

import React, { useMemo, useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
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

// ── Fix: file is useStudentQuery.ts, not useStdQuery.ts ──────
import { useStudentDashboard } from "@/hooks/useStdQuery";
import type { EnrollmentSummary } from "@/type/student.type";

// ── MMKV local tracking utils ────────────────────────────────
// These live in utils/storage.ts and return Set<string>.
// The Set size = count of watched / downloaded lecture IDs.
import { getCompletedLectures, getDownloadedLectures } from "@/utils/storage";

// ─────────────────────────────────────────────────────────────
// Icon color constants — Lucide needs raw hex, cannot use className
// ─────────────────────────────────────────────────────────────
const IC = {
  indigo: "#6366F1",
  amber: "#F59E0B",
  green: "#22C55E",
  red: "#EF4444",
  muted: "#9CA3AF",
  sub: "#6B7280",
  white: "#FFFFFF",
} as const;

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─────────────────────────────────────────────────────────────
// StatPill
// Two pills in a row: Batches (indigo) + Subjects (amber)
// ─────────────────────────────────────────────────────────────
interface StatPillProps {
  label: string;
  value: string | number;
  bgClass: string; // NativeWind bg color
  textColorClass: string;
  icon: React.ReactNode;
  index: number;
}

function StatPill({
  label,
  value,
  bgClass,
  textColorClass,
  icon,
  index,
}: StatPillProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 80 }}
      // flex: 1 is a dynamic layout value — must stay inline for Moti container
      style={{ flex: 1 }}
    >
      {/*
        mx-1 = marginHorizontal 4px
        NativeWind handles all padding, radius, alignment
      */}
      <View
        className={`mx-1 ${bgClass} rounded-2xl py-3.5 px-2.5 items-center`}
      >
        <View className="mb-1.5">{icon}</View>
        <Text className={`text-xl font-extrabold ${textColorClass}`}>
          {value}
        </Text>
        <Text className="text-[11px] text-gray-500 mt-0.5 font-medium text-center">
          {label}
        </Text>
      </View>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ProgressBanner
// Shown only when student has activity (watched or downloaded ≥ 1).
// Data comes from MMKV, NOT the API.
// ─────────────────────────────────────────────────────────────
interface ProgressBannerProps {
  completedCount: number;
  downloadedCount: number;
}

function ProgressBanner({
  completedCount,
  downloadedCount,
}: ProgressBannerProps) {
  if (completedCount === 0 && downloadedCount === 0) return null;

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "timing", duration: 400, delay: 100 }}
      // bg-indigo-500 is a fixed color — NW class is correct here
      // but borderRadius + padding are set via className too
      className="bg-indigo-500 rounded-[22px] p-5 mb-5"
    >
      {/* Label */}
      <Text className="absolute top-3 left-5 text-[10px] text-white/50 font-semibold tracking-widest">
        YOUR ACTIVITY
      </Text>

      <View className="flex-row items-center mt-3.5">
        {/* Watched */}
        <View className="flex-1 items-center">
          <View className="w-10 h-10 rounded-full bg-white/20 items-center justify-center mb-1.5">
            <PlayCircle size={20} color={IC.white} />
          </View>
          <Text className="text-2xl font-extrabold text-white">
            {completedCount}
          </Text>
          <Text className="text-[11px] text-white/65 mt-0.5">
            Lectures Watched
          </Text>
        </View>

        {/* Divider — 1px wide, height is fixed: inline is correct here */}
        <View
          style={{
            width: 1,
            height: 54,
            backgroundColor: "rgba(255,255,255,0.2)",
          }}
          className="mx-2"
        />

        {/* Downloaded */}
        <View className="flex-1 items-center">
          <View className="w-10 h-10 rounded-full bg-white/20 items-center justify-center mb-1.5">
            <Download size={20} color={IC.white} />
          </View>
          <Text className="text-2xl font-extrabold text-white">
            {downloadedCount}
          </Text>
          <Text className="text-[11px] text-white/65 mt-0.5">Downloaded</Text>
        </View>
      </View>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// EnrollmentCard
// ─────────────────────────────────────────────────────────────
interface EnrollmentCardProps {
  enrollment: EnrollmentSummary;
  index: number;
  onPress: () => void;
}

function EnrollmentCard({ enrollment, index, onPress }: EnrollmentCardProps) {
  const isPaid = enrollment.paymentStatus === "paid";

  return (
    <MotiView
      from={{ opacity: 0, translateX: -16 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 400, delay: index * 100 }}
      className="mb-3"
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.75}
        // Shadow must stay inline — NativeWind doesn't expose iOS shadow props
        style={Platform.select({
          ios: {
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
          },
        })}
        className="bg-white rounded-[20px] p-[18px] border border-gray-100 elevation-md"
      >
        {/* Top row: icon + name + chevron */}
        <View className="flex-row items-start mb-3">
          <View className="w-11 h-11 rounded-[14px] bg-indigo-50 items-center justify-center mr-3">
            <GraduationCap size={22} color={IC.indigo} />
          </View>

          <View className="flex-1">
            <Text
              className="text-[15px] font-bold text-gray-900"
              numberOfLines={2}
            >
              {enrollment.batch.name}
            </Text>
            <Text className="text-xs text-gray-400 mt-0.5">
              Enrolled {formatDate(enrollment.enrolledAt)}
            </Text>
          </View>

          <ChevronRight size={18} color={IC.muted} style={{ marginTop: 2 }} />
        </View>

        {/* Bottom row: subject count + status badges */}
        <View className="flex-row items-center">
          <View className="flex-row items-center mr-3.5">
            <Layers size={13} color={IC.sub} style={{ marginRight: 4 }} />
            <Text className="text-xs text-gray-500">
              {enrollment.batch.totalSubjects}{" "}
              {enrollment.batch.totalSubjects === 1 ? "Subject" : "Subjects"}
            </Text>
          </View>

          {enrollment.batch.isActive && (
            <View className="flex-row items-center bg-green-50 rounded-full px-2 py-[3px] mr-1.5">
              <CheckCircle2
                size={11}
                color={IC.green}
                style={{ marginRight: 3 }}
              />
              <Text className="text-[11px] text-green-500 font-semibold">
                Active
              </Text>
            </View>
          )}

          {/* Only show unpaid badge — paid is implied */}
          {!isPaid && (
            <View className="flex-row items-center bg-amber-50 rounded-full px-2 py-[3px] ml-auto">
              <Clock size={11} color={IC.amber} style={{ marginRight: 3 }} />
              <Text className="text-[11px] text-amber-500 font-semibold">
                Unpaid
              </Text>
            </View>
          )}
        </View>

        {/* Unpaid warning strip */}
        {!isPaid && (
          <View className="flex-row items-center bg-amber-50 rounded-xl px-2.5 py-[7px] mt-2.5">
            <AlertCircle
              size={13}
              color={IC.amber}
              style={{ marginRight: 6 }}
            />
            <Text className="text-xs text-amber-500 font-medium flex-1">
              Payment pending — contact your professor to unlock content.
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// LoadingSkeleton
// Shown only when: isLoading === true AND no cached data yet
// ─────────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header skeleton */}
        <View className="pt-4 pb-6">
          <View className="w-24 h-3.5 bg-gray-200 rounded-full mb-2.5" />
          <View className="w-44 h-7 bg-gray-200 rounded-lg" />
        </View>

        {/* Stat row skeleton */}
        <View className="flex-row mb-4 -mx-1">
          {[0, 1].map((i) => (
            <View
              key={i}
              className="flex-1 mx-1 h-24 bg-gray-100 rounded-2xl"
            />
          ))}
        </View>

        {/* Card skeletons */}
        {[0, 1].map((i) => (
          <View
            key={i}
            className="bg-white rounded-[20px] p-[18px] mb-3 h-28 border border-gray-100"
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────
// ErrorState
// Shown only when: isError === true AND no cached data
// ─────────────────────────────────────────────────────────────
function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <SafeAreaView className="flex-1 bg-slate-50 justify-center items-center">
      <View className="w-16 h-16 rounded-full bg-red-50 items-center justify-center mb-4">
        <AlertCircle size={28} color={IC.red} />
      </View>
      <Text className="text-[17px] font-bold text-gray-900 mb-1.5">
        Failed to load dashboard
      </Text>
      <Text className="text-[13px] text-gray-500 mb-6 text-center px-8 leading-5">
        Check your connection and try again.
      </Text>
      <TouchableOpacity
        onPress={onRetry}
        className="flex-row items-center bg-indigo-500 rounded-[14px] px-5 py-3"
      >
        <RefreshCw size={15} color={IC.white} style={{ marginRight: 7 }} />
        <Text className="text-white font-bold text-sm">Try Again</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────
// EmptyState
// Shown when: API returned successfully but enrollments = []
// ─────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 400 }}
      className="bg-white rounded-[20px] p-8 items-center border border-dashed border-gray-200"
    >
      <View className="w-14 h-14 rounded-full bg-indigo-50 items-center justify-center mb-3.5">
        <BookOpen size={26} color={IC.indigo} />
      </View>
      <Text className="text-[15px] font-bold text-gray-900 mb-1.5">
        No Enrollments Yet
      </Text>
      <Text className="text-[13px] text-gray-500 text-center leading-5">
        You haven't been enrolled in any batch.{"\n"}Contact your professor to
        get started.
      </Text>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// HomeScreen — main export
// ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();

  // ── Remote data ──────────────────────────────────────────────
  const { data, isLoading, isError, refetch, isRefetching } =
    useStudentDashboard();

  // ── MMKV local progress ──────────────────────────────────────
  // Re-read every time screen comes into focus — no API call.
  // Counts update after student watches/downloads in a nested screen.
  const [completedCount, setCompletedCount] = useState(0);
  const [downloadedCount, setDownloadedCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setCompletedCount(getCompletedLectures().size);
      setDownloadedCount(getDownloadedLectures().size);
    }, []),
  );

  // ── Derived stats ─────────────────────────────────────────────
  const apiStats = useMemo(() => {
    if (!data) return null;
    const totalSubjects = data.enrollments.reduce(
      (sum, e) => sum + (e.batch.totalSubjects ?? 0),
      0,
    );
    return { batchCount: data.enrollments.length, totalSubjects };
  }, [data]);

  // ── Guards ────────────────────────────────────────────────────
  // Only show skeleton when there is no cached data at all.
  // placeholderData in the hook means `data` is populated from MMKV
  // even before the network response — so the skeleton rarely shows.
  if (isLoading && !data) return <LoadingSkeleton />;
  if (isError && !data) return <ErrorState onRetry={refetch} />;

  const profile = data?.profile;
  const enrollments = data?.enrollments ?? [];

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={IC.indigo}
            colors={[IC.indigo]}
          />
        }
      >
        {/* ── Header ──────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          className="pt-4 pb-6"
        >
          <Text className="text-[13px] text-gray-400">{greeting()} 👋</Text>
          <Text className="text-[24px] font-extrabold text-gray-900 mt-1 -tracking-[0.4px]">
            {profile?.fullName ?? "Student"}
          </Text>
          {profile?.studentCode ? (
            <Text className="text-xs text-gray-400 mt-0.5">
              #{profile.studentCode}
            </Text>
          ) : null}
        </MotiView>

        {/* ── Stats row (API) ──────────────────────────────────── */}
        {apiStats && (
          <View className="flex-row mb-4 -mx-1">
            <StatPill
              label="Batches"
              value={apiStats.batchCount}
              bgClass="bg-indigo-50"
              textColorClass="text-indigo-500"
              icon={<GraduationCap size={18} color={IC.indigo} />}
              index={0}
            />
            <StatPill
              label="Subjects"
              value={apiStats.totalSubjects}
              bgClass="bg-amber-50"
              textColorClass="text-amber-500"
              icon={<Layers size={18} color={IC.amber} />}
              index={1}
            />
          </View>
        )}

        {/* ── Progress banner (MMKV) ───────────────────────────── */}
        {/*
         * Source: MMKV only — no API call.
         * completedCount  = lectures marked as watched by the student.
         * downloadedCount = lectures saved for offline playback.
         * Hidden when both are 0 (new student with no activity).
         * Refreshes on every screen focus via useFocusEffect above.
         */}
        <ProgressBanner
          completedCount={completedCount}
          downloadedCount={downloadedCount}
        />

        {/* ── Section header ───────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 350, delay: 100 }}
          className="flex-row items-center mb-3.5"
        >
          <Text className="text-base font-bold text-gray-900 flex-1">
            My Batches
          </Text>
          {enrollments.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push("/(studentDashboard)/classes")}
              hitSlop={8}
            >
              <Text className="text-[13px] text-indigo-500 font-semibold">
                See all
              </Text>
            </TouchableOpacity>
          )}
        </MotiView>

        {/* ── Cards / empty state ──────────────────────────────── */}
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

        {/* ── Suspended account warning ────────────────────────── */}
        {profile?.status === "suspended" && (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 350, delay: 200 }}
            className="flex-row items-start bg-red-50 rounded-[14px] p-3.5 mt-2 border border-red-100"
          >
            <AlertCircle
              size={16}
              color={IC.red}
              style={{ marginRight: 10, marginTop: 1 }}
            />
            <Text className="text-[13px] text-red-500 flex-1 leading-5">
              Your account has been suspended. Contact your professor for
              support.
            </Text>
          </MotiView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
