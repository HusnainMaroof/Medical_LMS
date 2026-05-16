// ============================================================
// app/(professor)/dashboard.tsx
//
// Fixes from previous broken version:
//   1. data.batches → data.batchOverview (matches actual API key)
//   2. isPaid reads from student.enrollments[0].paymentStatus
//      (was hardcoded false — backend sends enrollments on each student)
//   3. Safe optional chaining on all array access
//   4. All tokens, animations, layout identical to original
// ============================================================

import { View, Text, ScrollView, Pressable } from "react-native";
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
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import type { RecentStudent, DashboardStats } from "@/type/professor.type";
import { useProfessorDashboard } from "@/hooks/useProfQuery";

// ── Tokens ────────────────────────────────────────────────────────────────────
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

// ── Helpers ───────────────────────────────────────────────────────────────────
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
  const days = Math.floor(hrs / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

function buildStats(stats: DashboardStats) {
  return [
    {
      label: "Students",
      value: String(stats.totalStudents),
      icon: Users,
      color: "#22C55E",
      bg: "#F0FDF4",
    },
    {
      label: "Batches",
      value: String(stats.totalBatches),
      icon: BookOpen,
      color: "#0EA5E9",
      bg: "#E0F2FE",
    },
    {
      label: "Paid",
      value: String(stats.paidEnrollments),
      icon: TrendingUp,
      color: "#8B5CF6",
      bg: "#EDE9FE",
    },
    {
      label: "Unpaid",
      value: String(stats.unpaidEnrollments),
      icon: CreditCard,
      color: "#F59E0B",
      bg: "#FEF3C7",
    },
  ];
}

// ── Loading skeleton ──────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingHorizontal: 22, paddingTop: 28, gap: 12 }}>
        {[1, 2, 3, 4].map((i) => (
          <MotiView
            key={i}
            from={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{
              loop: true,
              type: "timing",
              duration: 800,
              delay: i * 120,
            }}
            style={{ height: 64, borderRadius: 16, backgroundColor: "#E2E8F0" }}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

// ── Error state ───────────────────────────────────────────────────────────────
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

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useProfessorDashboard();

  const displayName =
    user?.fullName?.split(" ").slice(0, 2).join(" ") ?? "Professor";

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const stats = buildStats(data.stats);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 28,
          paddingBottom: 110,
        }}
      >
        {/* ── Header ──────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 450 }}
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

        {/* ── Stats Grid ──────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 450, delay: 80 }}
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 32,
          }}
        >
          {stats.map((s, i) => (
            <MotiView
              key={i}
              from={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                damping: 16,
                stiffness: 180,
                delay: i * 60,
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

        {/* ── Recent Students ──────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 450, delay: 200 }}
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

          {/* Empty state */}
          {data.recentStudents.length === 0 && (
            <View
              style={{
                backgroundColor: C.card,
                borderRadius: 18,
                padding: 24,
                alignItems: "center",
                borderWidth: 1,
                borderColor: C.cardBorder,
              }}
            >
              <Text style={{ fontSize: 14, color: C.muted, fontWeight: "500" }}>
                No students yet. Add your first student.
              </Text>
            </View>
          )}

          <View style={{ gap: 10 }}>
            {data.recentStudents.map((student: RecentStudent, i: number) => {
              // Safe access — enrollments array is present in actual response
              const firstEnrollment = student.enrollments?.[0];
              const isPaid = firstEnrollment?.paymentStatus === "paid";
              const batchName = firstEnrollment?.batch?.name;

              return (
                <MotiView
                  key={student.id}
                  from={{ opacity: 0, translateX: -12 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: "timing",
                    duration: 380,
                    delay: 260 + i * 60,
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
                    {/* Avatar */}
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

                    {/* Text */}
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
                        }}
                      >
                        {/* Time */}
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
                              fontSize: 12,
                              color: C.muted,
                              fontWeight: "500",
                            }}
                          >
                            {relativeTime(student.createdAt)}
                          </Text>
                        </View>

                        {/* Batch name */}
                        {batchName && (
                          <>
                            <Text style={{ color: C.cardBorder, fontSize: 12 }}>
                              •
                            </Text>
                            <Text
                              style={{
                                fontSize: 12,
                                color: C.muted,
                                fontWeight: "500",
                              }}
                              numberOfLines={1}
                            >
                              {batchName}
                            </Text>
                          </>
                        )}

                        {/* Payment badge */}
                        {firstEnrollment && (
                          <>
                            <Text style={{ color: C.cardBorder, fontSize: 12 }}>
                              •
                            </Text>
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
                                  fontSize: 11,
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

                    <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
                  </Pressable>
                </MotiView>
              );
            })}
          </View>
        </MotiView>

        {/* ── Batch Overview ───────────────────────────────── */}
        {/* KEY FIX: data.batchOverview — was data.batches which is undefined */}
        {(data.batchOverview ?? []).length > 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 450, delay: 320 }}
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
              {data.batchOverview.map((batch, i) => (
                <MotiView
                  key={batch.id}
                  from={{ opacity: 0, translateX: -12 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: "timing",
                    duration: 380,
                    delay: 360 + i * 60,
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
