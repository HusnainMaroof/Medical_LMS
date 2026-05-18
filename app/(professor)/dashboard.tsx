// ============================================================
// app/(professor)/dashboard.tsx
// NativeWind v4 + Moti spring animations + skeleton loading
// ============================================================

import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import {
  BookOpen, Users, TrendingUp, CreditCard,
  ChevronRight, Clock, WifiOff, GraduationCap,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useProfessorDashboard } from "@/hooks/useProfQuery";
import type { DashboardStats, RecentStudent, BatchOverview } from "@/type/professor.type";

// ── helpers ────────────────────────────────────────────────
function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning 👋";
  if (h < 17) return "Good afternoon 👋";
  return "Good evening 👋";
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function buildStatCards(stats: DashboardStats) {
  return [
    { label: "Students", value: stats.totalStudents,     icon: Users,      color: "#22C55E", bg: "#F0FDF4" },
    { label: "Batches",  value: stats.totalBatches,      icon: BookOpen,   color: "#0EA5E9", bg: "#E0F2FE" },
    { label: "Paid",     value: stats.paidEnrollments,   icon: TrendingUp, color: "#8B5CF6", bg: "#EDE9FE" },
    { label: "Unpaid",   value: stats.unpaidEnrollments, icon: CreditCard, color: "#F59E0B", bg: "#FEF3C7" },
  ];
}

// ── Skeleton pulse ─────────────────────────────────────────
function Pulse({ delay = 0, h = 16, r = 10, style: s }: {
  delay?: number; h?: number; r?: number; style?: any;
}) {
  return (
    <MotiView
      from={{ opacity: 0.3 }}
      animate={{ opacity: 0.9 }}
      transition={{ type: "timing", duration: 850, loop: true, delay }}
      style={[{ height: h, borderRadius: r, backgroundColor: "#E2E8F0" }, s]}
    />
  );
}

// ── Skeleton screen ────────────────────────────────────────
function SkeletonScreen() {
  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 60 }}
      >
        <View className="gap-2 mb-8">
          <Pulse h={13} r={7} delay={0}  style={{ width: "38%" }} />
          <Pulse h={22} r={9} delay={80} style={{ width: "55%" }} />
        </View>

        <View className="flex-row flex-wrap mb-8" style={{ gap: 12 }}>
          {[0,1,2,3].map(i => (
            <MotiView
              key={i}
              from={{ opacity: 0.3 }}
              animate={{ opacity: 0.9 }}
              transition={{ type: "timing", duration: 850, loop: true, delay: i * 90 }}
              style={{ width: "47%", height: 112, borderRadius: 20, backgroundColor: "#E2E8F0" }}
            />
          ))}
        </View>

        <Pulse h={14} r={7} delay={200} style={{ width: "40%", marginBottom: 14 }} />
        {[0,1,2].map(i => (
          <Pulse key={i} h={72} r={18} delay={280 + i * 80} style={{ marginBottom: 10 }} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Error state ────────────────────────────────────────────
function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC] items-center justify-center gap-4">
      <WifiOff size={40} color="#94A3B8" strokeWidth={1.5} />
      <Text className="text-[15px] font-semibold text-slate-500">Could not load dashboard</Text>
      <Pressable onPress={onRetry} className="bg-green-500 px-6 py-2.5 rounded-xl active:opacity-75">
        <Text className="text-white font-bold text-sm">Retry</Text>
      </Pressable>
    </SafeAreaView>
  );
}

// ── Stat card ──────────────────────────────────────────────
function StatCard({ s, i }: { s: ReturnType<typeof buildStatCards>[0]; i: number }) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.88, translateY: 14 }}
      animate={{ opacity: 1, scale: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 16, stiffness: 180, delay: i * 65 }}
      style={{
        width: "47%", backgroundColor: "#fff", borderRadius: 20,
        padding: 18, borderWidth: 1, borderColor: "#F1F5F9",
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
      }}
    >
      <View style={{
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: s.bg, alignItems: "center",
        justifyContent: "center", marginBottom: 12,
      }}>
        <s.icon size={20} color={s.color} strokeWidth={2} />
      </View>
      <Text style={{ fontSize: 26, fontWeight: "800", color: "#0F172A", marginBottom: 2 }}>
        {s.value}
      </Text>
      <Text style={{ fontSize: 12, fontWeight: "600", color: "#94A3B8" }}>{s.label}</Text>
    </MotiView>
  );
}

// ── Recent student row ─────────────────────────────────────
function RecentStudentRow({ student, i }: { student: RecentStudent; i: number }) {
  const enrollment = student.enrollments?.[0];
  const isPaid = enrollment?.paymentStatus === "paid";
  return (
    <MotiView
      from={{ opacity: 0, translateX: -16 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 200, delay: 240 + i * 60 }}
      style={{ marginBottom: 10 }}
    >
      <Pressable
        className="bg-white rounded-[18px] p-4 flex-row items-center border border-slate-100 active:opacity-80"
        style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 }}
      >
        <View className="w-11 h-11 rounded-full bg-green-50 border border-green-200 items-center justify-center mr-3.5">
          <Text className="text-base font-extrabold text-green-600">
            {student.fullName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-[14px] font-bold text-slate-900 mb-0.5" numberOfLines={1}>
            {student.fullName}
          </Text>
          <View className="flex-row items-center flex-wrap" style={{ gap: 5 }}>
            <Clock size={11} color="#94A3B8" strokeWidth={2} />
            <Text className="text-[11px] text-slate-400 font-medium">{relativeTime(student.createdAt)}</Text>
            {enrollment?.batch?.name && (
              <>
                <Text className="text-slate-200">·</Text>
                <Text className="text-[11px] text-slate-400 font-medium" numberOfLines={1}>
                  {enrollment.batch.name}
                </Text>
              </>
            )}
            {enrollment && (
              <View className={`px-1.5 py-0.5 rounded-md ${isPaid ? "bg-green-50" : "bg-red-50"}`}>
                <Text className={`text-[10px] font-bold ${isPaid ? "text-green-600" : "text-red-500"}`}>
                  {isPaid ? "Paid" : "Unpaid"}
                </Text>
              </View>
            )}
          </View>
        </View>
        <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
      </Pressable>
    </MotiView>
  );
}

// ── Batch row ──────────────────────────────────────────────
function BatchRow({ batch, i, onPress }: { batch: BatchOverview; i: number; onPress: () => void }) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -16 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 200, delay: 340 + i * 60 }}
      style={{ marginBottom: 10 }}
    >
      <Pressable
        onPress={onPress}
        className="bg-white rounded-[18px] p-4 flex-row items-center border border-slate-100 active:opacity-80"
        style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 }}
      >
        <View className="w-11 h-11 rounded-xl bg-sky-50 items-center justify-center mr-3.5">
          <BookOpen size={20} color="#0EA5E9" strokeWidth={2} />
        </View>
        <View className="flex-1">
          <Text className="text-[14px] font-bold text-slate-900 mb-0.5">{batch.name}</Text>
          <Text className="text-[12px] text-slate-400 font-medium">
            {batch._count.subjects} subjects · {batch._count.enrollments} students
          </Text>
        </View>
        <View className={`px-2 py-1 rounded-lg mr-2 ${batch.isActive ? "bg-green-50" : "bg-slate-100"}`}>
          <Text className={`text-[11px] font-bold ${batch.isActive ? "text-green-600" : "text-slate-400"}`}>
            {batch.isActive ? "Active" : "Inactive"}
          </Text>
        </View>
        <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
      </Pressable>
    </MotiView>
  );
}

// ── Main screen ────────────────────────────────────────────
export default function Dashboard() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useProfessorDashboard();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const displayName = user?.fullName?.split(" ").slice(0, 2).join(" ") ?? "Professor";

  if (isLoading) return <SkeletonScreen />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const statCards = buildStatCards(data.stats);

  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 110 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#22C55E" />}
      >
        {/* Header */}
        <MotiView
          from={{ opacity: 0, translateY: -14 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 200 }}
          style={{ marginBottom: 28 }}
        >
          <Text className="text-[13px] font-semibold text-slate-400 mb-1">{getGreeting()}</Text>
          <Text className="text-[24px] font-extrabold text-slate-900 tracking-tight">{displayName}</Text>
        </MotiView>

        {/* Stats Grid */}
        <View className="flex-row flex-wrap mb-8" style={{ gap: 12 }}>
          {statCards.map((s, i) => <StatCard key={i} s={s} i={i} />)}
        </View>

        {/* Recent Students */}
        <MotiView
          from={{ opacity: 0, translateY: 14 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 200, delay: 180 }}
        >
          <View className="flex-row justify-between items-center mb-3.5">
            <Text className="text-[16px] font-extrabold text-slate-900">Recent Students</Text>
            <Pressable onPress={() => router.push("/(professor)/students" as any)}>
              <View className="bg-green-50 border border-green-200 px-3 py-1.5 rounded-xl">
                <Text className="text-green-600 text-[12px] font-bold">See all</Text>
              </View>
            </Pressable>
          </View>

          {data.recentStudents.length === 0 ? (
            <View className="bg-white rounded-[18px] p-7 items-center border border-slate-100 gap-2">
              <GraduationCap size={28} color="#CBD5E1" strokeWidth={1.5} />
              <Text className="text-[14px] text-slate-400 font-medium text-center">
                No students yet. Add your first student.
              </Text>
            </View>
          ) : (
            <View>
              {data.recentStudents.map((s: RecentStudent, i: number) => (
                <RecentStudentRow key={s.id} student={s} i={i} />
              ))}
            </View>
          )}
        </MotiView>

        {/* Batch Overview */}
        {(data.batchOverview ?? []).length > 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 200, delay: 300 }}
            style={{ marginTop: 32 }}
          >
            <Text className="text-[16px] font-extrabold text-slate-900 mb-3.5">Batches</Text>
            <View>
              {data.batchOverview.map((b: BatchOverview, i: number) => (
                <BatchRow
                  key={b.id} batch={b} i={i}
                  onPress={() => router.push(`/(professor)/batches/${b.id}` as any)}
                />
              ))}
            </View>
          </MotiView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}