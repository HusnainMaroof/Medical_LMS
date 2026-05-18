// ============================================================
// app/(professor)/dashboard.tsx
// Real data from useProfessorDashboard()
// All types verified against actual backend response shapes
// ============================================================

import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import {
  BookOpen,
  Users,
  TrendingUp,
  CreditCard,
  ChevronRight,
  Clock,
  WifiOff,
  GraduationCap,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useProfessorDashboard } from "@/hooks/useProfQuery";
import type {
  DashboardStats,
  RecentStudent,
  BatchOverview,
} from "@/type/professor.type";

const C = {
  bg: "#F7F8FC",
  card: "#FFFFFF",
  cardBorder: "#F1F5F9",
  green: "#22C55E",
  greenFaint: "#F0FDF4",
  greenBorder: "#86EFAC",
  muted: "#94A3B8",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  red: "#EF4444",
  redFaint: "#FEF2F2",
};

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
    {
      label: "Students",
      value: stats.totalStudents,
      icon: Users,
      color: "#22C55E",
      bg: "#F0FDF4",
    },
    {
      label: "Batches",
      value: stats.totalBatches,
      icon: BookOpen,
      color: "#0EA5E9",
      bg: "#E0F2FE",
    },
    {
      label: "Paid",
      value: stats.paidEnrollments,
      icon: TrendingUp,
      color: "#8B5CF6",
      bg: "#EDE9FE",
    },
    {
      label: "Unpaid",
      value: stats.unpaidEnrollments,
      icon: CreditCard,
      color: "#F59E0B",
      bg: "#FEF3C7",
    },
  ];
}

function Skeleton() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingHorizontal: 22, paddingTop: 28, gap: 12 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <MotiView
            key={i}
            from={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{
              loop: true,
              type: "timing",
              duration: 800,
              delay: i * 100,
            }}
            style={{
              height: i === 1 ? 56 : 72,
              borderRadius: 16,
              backgroundColor: "#E2E8F0",
            }}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
        }}
      >
        <WifiOff size={40} color={C.muted} strokeWidth={1.5} />
        <Text
          style={{ fontSize: 15, fontWeight: "600", color: C.textSecondary }}
        >
          Could not load dashboard
        </Text>
        <Pressable
          onPress={onRetry}
          style={{
            backgroundColor: C.green,
            paddingHorizontal: 24,
            paddingVertical: 10,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>
            Retry
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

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

  const displayName =
    user?.fullName?.split(" ").slice(0, 2).join(" ") ?? "Professor";

  if (isLoading) return <Skeleton />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const statCards = buildStatCards(data.stats);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 28,
          paddingBottom: 110,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={C.green}
          />
        }
      >
        {/* Header */}
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          style={{ marginBottom: 28 }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: C.muted,
              marginBottom: 4,
            }}
          >
            {getGreeting()}
          </Text>
          <Text
            style={{ fontSize: 24, fontWeight: "800", color: C.textPrimary }}
          >
            {displayName}
          </Text>
        </MotiView>

        {/* Stats Grid */}
        <MotiView
          from={{ opacity: 0, translateY: 14 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400, delay: 60 }}
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 32,
          }}
        >
          {statCards.map((s, i) => (
            <MotiView
              key={i}
              from={{ opacity: 0, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                damping: 16,
                stiffness: 180,
                delay: i * 55,
              }}
              style={{
                width: "47%",
                backgroundColor: C.card,
                borderRadius: 20,
                padding: 18,
                borderWidth: 1,
                borderColor: C.cardBorder,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.04,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: s.bg,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                <s.icon size={20} color={s.color} strokeWidth={2} />
              </View>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: "800",
                  color: C.textPrimary,
                  marginBottom: 2,
                }}
              >
                {s.value}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.muted }}>
                {s.label}
              </Text>
            </MotiView>
          ))}
        </MotiView>

        {/* Recent Students */}
        <MotiView
          from={{ opacity: 0, translateY: 14 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400, delay: 180 }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <Text
              style={{ fontSize: 16, fontWeight: "800", color: C.textPrimary }}
            >
              Recent Students
            </Text>
            <Pressable
              onPress={() => router.push("/(professor)/students" as any)}
            >
              <View
                style={{
                  backgroundColor: C.greenFaint,
                  borderWidth: 1,
                  borderColor: C.greenBorder,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: C.green, fontSize: 12, fontWeight: "700" }}
                >
                  See all
                </Text>
              </View>
            </Pressable>
          </View>

          {data.recentStudents.length === 0 ? (
            <View
              style={{
                backgroundColor: C.card,
                borderRadius: 18,
                padding: 28,
                alignItems: "center",
                borderWidth: 1,
                borderColor: C.cardBorder,
                gap: 8,
              }}
            >
              <GraduationCap size={28} color={C.muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, color: C.muted, fontWeight: "500" }}>
                No students yet. Add your first student.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {data.recentStudents.map((student: RecentStudent, i: number) => {
                const enrollment = student.enrollments?.[0];
                const isPaid = enrollment?.paymentStatus === "paid";

                return (
                  <MotiView
                    key={student.id}
                    from={{ opacity: 0, translateX: -10 }}
                    animate={{ opacity: 1, translateX: 0 }}
                    transition={{
                      type: "timing",
                      duration: 350,
                      delay: 240 + i * 55,
                    }}
                  >
                    <Pressable
                      style={{
                        backgroundColor: C.card,
                        borderRadius: 18,
                        padding: 16,
                        flexDirection: "row",
                        alignItems: "center",
                        borderWidth: 1,
                        borderColor: C.cardBorder,
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.03,
                        shadowRadius: 4,
                        elevation: 1,
                      }}
                    >
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 22,
                          backgroundColor: C.greenFaint,
                          borderWidth: 1,
                          borderColor: C.greenBorder,
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: 14,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "800",
                            color: C.green,
                          }}
                        >
                          {student.fullName.charAt(0).toUpperCase()}
                        </Text>
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: "700",
                            color: C.textPrimary,
                            marginBottom: 3,
                          }}
                          numberOfLines={1}
                        >
                          {student.fullName}
                        </Text>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 6,
                            flexWrap: "wrap",
                          }}
                        >
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Clock size={11} color={C.muted} strokeWidth={2} />
                            <Text
                              style={{
                                fontSize: 11,
                                color: C.muted,
                                fontWeight: "500",
                              }}
                            >
                              {relativeTime(student.createdAt)}
                            </Text>
                          </View>
                          {enrollment?.batch?.name && (
                            <>
                              <Text style={{ color: C.cardBorder }}>•</Text>
                              <Text
                                style={{
                                  fontSize: 11,
                                  color: C.muted,
                                  fontWeight: "500",
                                }}
                                numberOfLines={1}
                              >
                                {enrollment.batch.name}
                              </Text>
                            </>
                          )}
                          {enrollment && (
                            <>
                              <Text style={{ color: C.cardBorder }}>•</Text>
                              <View
                                style={{
                                  paddingHorizontal: 7,
                                  paddingVertical: 2,
                                  borderRadius: 6,
                                  backgroundColor: isPaid
                                    ? C.greenFaint
                                    : C.redFaint,
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 10,
                                    fontWeight: "700",
                                    color: isPaid ? C.green : C.red,
                                  }}
                                >
                                  {isPaid ? "Paid" : "Unpaid"}
                                </Text>
                              </View>
                            </>
                          )}
                        </View>
                      </View>
                      <ChevronRight
                        size={16}
                        color="#E2E8F0"
                        strokeWidth={2.5}
                      />
                    </Pressable>
                  </MotiView>
                );
              })}
            </View>
          )}
        </MotiView>

        {/* Batch Overview */}
        {(data.batchOverview ?? []).length > 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 300 }}
            style={{ marginTop: 32 }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "800",
                color: C.textPrimary,
                marginBottom: 14,
              }}
            >
              Batches
            </Text>
            <View style={{ gap: 10 }}>
              {data.batchOverview.map((batch: BatchOverview, i: number) => (
                <MotiView
                  key={batch.id}
                  from={{ opacity: 0, translateX: -10 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: "timing",
                    duration: 350,
                    delay: 340 + i * 55,
                  }}
                >
                  <Pressable
                    onPress={() =>
                      router.push(`/(professor)/batches/${batch.id}` as any)
                    }
                    style={{
                      backgroundColor: C.card,
                      borderRadius: 18,
                      padding: 16,
                      flexDirection: "row",
                      alignItems: "center",
                      borderWidth: 1,
                      borderColor: C.cardBorder,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.03,
                      shadowRadius: 4,
                      elevation: 1,
                    }}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: "#E0F2FE",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 14,
                      }}
                    >
                      <BookOpen size={20} color="#0EA5E9" strokeWidth={2} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "700",
                          color: C.textPrimary,
                          marginBottom: 3,
                        }}
                      >
                        {batch.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: C.muted,
                          fontWeight: "500",
                        }}
                      >
                        {batch._count.subjects} subjects ·{" "}
                        {batch._count.enrollments} students
                      </Text>
                    </View>
                    <View
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 8,
                        backgroundColor: batch.isActive
                          ? C.greenFaint
                          : "#F1F5F9",
                        marginRight: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: batch.isActive ? C.green : C.muted,
                        }}
                      >
                        {batch.isActive ? "Active" : "Inactive"}
                      </Text>
                    </View>
                    <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
                  </Pressable>
                </MotiView>
              ))}
            </View>
          </MotiView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
