// ============================================================
// app/(professor)/profile.tsx
// - useAuthStore (not AppContext)
// - Real stats from useProfessorDashboard
// - Logout loading state (spinner replaces button text)
// - Moti skeleton on stats while loading
// - Staggered entry animations throughout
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
import { MotiView, AnimatePresence } from "moti";
import * as Haptics from "expo-haptics";
import {
  Bell,
  Shield,
  Moon,
  HelpCircle,
  Mail,
  ChevronRight,
  LogOut,
  Users,
  BookOpen,
  GraduationCap,
} from "lucide-react-native";
import { useAuthStore } from "@/store/auth.store";
import { logoutApi } from "@/apis/auth.apis";
import { useProfessorDashboard } from "@/hooks/useProfQuery";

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
  shimmer: "#EEF0F5",
};

const MENU = [
  {
    group: "Account",
    items: [
      { icon: Bell, label: "Notifications", color: "#22C55E" },
      { icon: Shield, label: "Privacy", color: "#0EA5E9" },
      { icon: Moon, label: "Appearance", color: "#8B5CF6" },
    ],
  },
  {
    group: "Support",
    items: [
      { icon: HelpCircle, label: "Help Center", color: "#F59E0B" },
      { icon: Mail, label: "Contact Support", color: "#22C55E" },
    ],
  },
];

// ── Skeleton pulse ─────────────────────────────────────────
function SkeletonBox({
  width,
  height,
  borderRadius = 8,
  delay = 0,
}: {
  width: number | string;
  height: number;
  borderRadius?: number;
  delay?: number;
}) {
  return (
    <MotiView
      from={{ opacity: 0.4 }}
      animate={{ opacity: 1 }}
      transition={{
        type: "timing",
        duration: 750,
        loop: true,
        delay,
      }}
      style={{
        width: width as any,
        height,
        borderRadius,
        backgroundColor: C.shimmer,
      }}
    />
  );
}

// ── Stat skeleton ──────────────────────────────────────────
function StatSkeleton({ delay }: { delay: number }) {
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 6 }}>
      <SkeletonBox width={32} height={32} borderRadius={10} delay={delay} />
      <SkeletonBox width={36} height={18} borderRadius={6} delay={delay + 60} />
      <SkeletonBox width={48} height={11} borderRadius={5} delay={delay + 120} />
    </View>
  );
}

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data, isLoading: statsLoading } = useProfessorDashboard();

  const displayName =
    user?.fullName?.split(" ").slice(0, 2).join(" ") ?? "Professor";
  const initials = displayName.substring(0, 2).toUpperCase();

  const stats = [
    {
      label: "Students",
      value: data?.stats.totalStudents ?? 0,
      icon: Users,
    },
    {
      label: "Batches",
      value: data?.stats.totalBatches ?? 0,
      icon: BookOpen,
    },
    {
      label: "Enrolled",
      value: data?.stats.totalEnrollments ?? 0,
      icon: GraduationCap,
    },
  ];

  const handleLogout = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setIsLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      // swallow — still clear local state
    }
    clearAuth(); // RouteGuard redirects automatically
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* ── Profile Card ── */}
        <MotiView
          from={{ opacity: 0, scale: 0.93, translateY: -8 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 180 }}
          style={{
            margin: 22,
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
          }}
        >
          {/* Avatar */}
          <MotiView
            from={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              damping: 16,
              stiffness: 200,
              delay: 80,
            }}
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              backgroundColor: C.greenFaint,
              borderWidth: 2,
              borderColor: C.greenBorder,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14,
              shadowColor: C.green,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.2,
              shadowRadius: 10,
              elevation: 4,
            }}
          >
            <Text
              style={{ fontSize: 26, fontWeight: "800", color: C.green }}
            >
              {initials}
            </Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 380, delay: 140 }}
            style={{ alignItems: "center", gap: 4 }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "800",
                color: C.textPrimary,
                marginBottom: 4,
              }}
            >
              {displayName}
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: C.muted,
                fontWeight: "500",
                marginBottom: 14,
              }}
            >
              {user?.email ?? ""}
            </Text>

            {/* Role badge */}
            <View
              style={{
                backgroundColor: C.greenFaint,
                borderWidth: 1,
                borderColor: C.greenBorder,
                borderRadius: 20,
                paddingHorizontal: 14,
                paddingVertical: 5,
                marginBottom: 20,
              }}
            >
              <Text
                style={{
                  color: C.green,
                  fontSize: 11,
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                Professor
              </Text>
            </View>
          </MotiView>

          {/* Stats — skeleton while loading */}
          <View
            style={{
              flexDirection: "row",
              width: "100%",
              borderTopWidth: 1,
              borderTopColor: C.cardBorder,
              paddingTop: 16,
            }}
          >
            {statsLoading
              ? stats.map((_, i) => (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      borderRightWidth: i < stats.length - 1 ? 1 : 0,
                      borderRightColor: C.cardBorder,
                    }}
                  >
                    <StatSkeleton delay={i * 80} />
                  </View>
                ))
              : stats.map((s, i) => (
                  <MotiView
                    key={i}
                    from={{ opacity: 0, translateY: 10 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "spring",
                      damping: 18,
                      stiffness: 200,
                      delay: i * 80 + 200,
                    }}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      borderRightWidth: i < stats.length - 1 ? 1 : 0,
                      borderRightColor: C.cardBorder,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: C.greenFaint,
                        borderWidth: 1,
                        borderColor: C.greenBorder,
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 6,
                      }}
                    >
                      <s.icon size={15} color={C.green} strokeWidth={2} />
                    </View>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "800",
                        color: C.textPrimary,
                      }}
                    >
                      {s.value}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontWeight: "600",
                        marginTop: 2,
                      }}
                    >
                      {s.label}
                    </Text>
                  </MotiView>
                ))}
          </View>
        </MotiView>

        {/* ── Menu Groups ── */}
        {MENU.map((group, gi) => (
          <MotiView
            key={group.group}
            from={{ opacity: 0, translateY: 18 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
              delay: gi * 80 + 180,
            }}
            style={{ paddingHorizontal: 22, marginBottom: 18 }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 10,
                marginLeft: 4,
              }}
            >
              {group.group}
            </Text>

            <View
              style={{
                backgroundColor: C.card,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: C.cardBorder,
                overflow: "hidden",
              }}
            >
              {group.items.map((item, ii) => (
                <MotiView
                  key={item.label}
                  from={{ opacity: 0, translateX: -8 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: "timing",
                    duration: 300,
                    delay: gi * 80 + ii * 50 + 220,
                  }}
                >
                  <Pressable
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingHorizontal: 18,
                      paddingVertical: 15,
                      borderBottomWidth: ii < group.items.length - 1 ? 1 : 0,
                      borderBottomColor: "#F8FAFC",
                      gap: 14,
                    }}
                  >
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        backgroundColor: `${item.color}15`,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <item.icon size={18} color={item.color} strokeWidth={2} />
                    </View>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 15,
                        fontWeight: "600",
                        color: C.textPrimary,
                      }}
                    >
                      {item.label}
                    </Text>
                    <ChevronRight
                      size={16}
                      color="#E2E8F0"
                      strokeWidth={2.5}
                    />
                  </Pressable>
                </MotiView>
              ))}
            </View>
          </MotiView>
        ))}

        {/* ── Sign Out ── */}
        <MotiView
          from={{ opacity: 0, translateY: 18 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: "spring",
            damping: 20,
            stiffness: 200,
            delay: 360,
          }}
          style={{ paddingHorizontal: 22 }}
        >
          <Pressable onPress={handleLogout} disabled={isLoggingOut}>
            <MotiView
              animate={{
                backgroundColor: isLoggingOut ? "#FEE2E2" : C.redFaint,
                scale: isLoggingOut ? 0.98 : 1,
              }}
              transition={{ type: "spring", damping: 18, stiffness: 220 }}
              style={{
                height: 56,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: C.redBorder,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 10,
              }}
            >
              <AnimatePresence>
                {isLoggingOut ? (
                  <MotiView
                    key="loading"
                    from={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ type: "spring", damping: 18, stiffness: 220 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <ActivityIndicator color={C.red} size="small" />
                    <Text
                      style={{
                        color: C.red,
                        fontSize: 15,
                        fontWeight: "700",
                      }}
                    >
                      Signing out...
                    </Text>
                  </MotiView>
                ) : (
                  <MotiView
                    key="idle"
                    from={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ type: "spring", damping: 18, stiffness: 220 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <LogOut size={18} color={C.red} strokeWidth={2.5} />
                    <Text
                      style={{
                        color: C.red,
                        fontSize: 15,
                        fontWeight: "700",
                      }}
                    >
                      Sign Out
                    </Text>
                  </MotiView>
                )}
              </AnimatePresence>
            </MotiView>
          </Pressable>
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 600, delay: 500 }}
        >
          <Text
            style={{
              textAlign: "center",
              color: C.mutedLight,
              fontSize: 11,
              fontWeight: "500",
              marginTop: 24,
              letterSpacing: 0.5,
            }}
          >
            MedLearn · v1.0.0
          </Text>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
}