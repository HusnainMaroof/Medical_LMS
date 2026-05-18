// ============================================================
// app/(professor)/profile.tsx
// NativeWind v4 + Moti animations + logout loading state
// + skeleton on stats while dashboard data loads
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

// ── Skeleton pulse ─────────────────────────────────────────
function Pulse({
  delay = 0,
  h = 14,
  r = 8,
  style: s,
}: {
  delay?: number;
  h?: number;
  r?: number;
  style?: any;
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

const MENU = [
  {
    group: "Account",
    items: [
      { icon: Bell, label: "Notifications", color: "#22C55E", bg: "#F0FDF4" },
      { icon: Shield, label: "Privacy", color: "#0EA5E9", bg: "#E0F2FE" },
      { icon: Moon, label: "Appearance", color: "#8B5CF6", bg: "#EDE9FE" },
    ],
  },
  {
    group: "Support",
    items: [
      {
        icon: HelpCircle,
        label: "Help Center",
        color: "#F59E0B",
        bg: "#FEF3C7",
      },
      { icon: Mail, label: "Contact Support", color: "#22C55E", bg: "#F0FDF4" },
    ],
  },
];

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [loggingOut, setLoggingOut] = useState(false);

  const { data, isLoading: statsLoading } = useProfessorDashboard();

  const displayName =
    user?.fullName?.split(" ").slice(0, 2).join(" ") ?? "Professor";
  const initials = displayName.substring(0, 2).toUpperCase();

  const STATS = [
    { label: "Students", value: data?.stats.totalStudents ?? 0, icon: Users },
    { label: "Batches", value: data?.stats.totalBatches ?? 0, icon: BookOpen },
    {
      label: "Enrolled",
      value: data?.stats.totalEnrollments ?? 0,
      icon: GraduationCap,
    },
  ];

  const handleLogout = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      /* still clear */
    }
    clearAuth(); // RouteGuard redirects automatically
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* ── Profile card ── */}
        <MotiView
          from={{ opacity: 0, scale: 0.92, translateY: -10 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 180 }}
          style={{
            margin: 22,
            backgroundColor: "#fff",
            borderRadius: 24,
            padding: 24,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#F1F5F9",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 12,
            elevation: 3,
          }}
        >
          {/* Avatar */}
          <MotiView
            from={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              damping: 14,
              stiffness: 200,
              delay: 80,
            }}
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              backgroundColor: "#F0FDF4",
              borderWidth: 2,
              borderColor: "#86EFAC",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14,
              shadowColor: "#22C55E",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.22,
              shadowRadius: 10,
              elevation: 4,
            }}
          >
            <Text className="text-[26px] font-extrabold text-green-500">
              {initials}
            </Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
              delay: 140,
            }}
          >
            <Text className="text-[20px] font-extrabold text-slate-900 text-center mb-1">
              {displayName}
            </Text>
            <Text className="text-[13px] text-slate-400 font-medium text-center mb-3.5">
              {user?.email ?? ""}
            </Text>
            <View className="bg-green-50 border border-green-200 rounded-full px-3.5 py-1.5 self-center mb-5">
              <Text className="text-green-600 text-[11px] font-bold tracking-widest uppercase">
                Professor
              </Text>
            </View>
          </MotiView>

          {/* Stats row */}
          <View className="flex-row w-full border-t border-slate-100 pt-4">
            {STATS.map((s, i) => (
              <View
                key={i}
                className={`flex-1 items-center ${i < STATS.length - 1 ? "border-r border-slate-100" : ""}`}
              >
                {statsLoading ? (
                  <MotiView
                    from={{ opacity: 0, translateY: 8 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "spring",
                      damping: 18,
                      stiffness: 200,
                      delay: i * 80 + 200,
                    }}
                    style={{ alignItems: "center", gap: 6 }}
                  >
                    <Pulse h={32} r={10} delay={i * 80} style={{ width: 32 }} />
                    <Pulse
                      h={18}
                      r={6}
                      delay={i * 80 + 60}
                      style={{ width: 36 }}
                    />
                    <Pulse
                      h={11}
                      r={5}
                      delay={i * 80 + 120}
                      style={{ width: 44 }}
                    />
                  </MotiView>
                ) : (
                  <MotiView
                    from={{ opacity: 0, translateY: 10 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "spring",
                      damping: 18,
                      stiffness: 200,
                      delay: i * 80 + 200,
                    }}
                    style={{ alignItems: "center" }}
                  >
                    <View className="w-8 h-8 rounded-[10px] bg-green-50 border border-green-200 items-center justify-center mb-1.5">
                      <s.icon size={15} color="#22C55E" strokeWidth={2} />
                    </View>
                    <Text className="text-[18px] font-extrabold text-slate-900">
                      {s.value}
                    </Text>
                    <Text className="text-[11px] text-slate-400 font-semibold mt-0.5">
                      {s.label}
                    </Text>
                  </MotiView>
                )}
              </View>
            ))}
          </View>
        </MotiView>

        {/* ── Menu groups ── */}
        {MENU.map((group, gi) => (
          <MotiView
            key={group.group}
            from={{ opacity: 0, translateY: 18 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
              delay: gi * 80 + 200,
            }}
            style={{ paddingHorizontal: 22, marginBottom: 18 }}
          >
            <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2.5 ml-1">
              {group.group}
            </Text>
            <View className="bg-white rounded-[20px] border border-slate-100 overflow-hidden">
              {group.items.map((item, ii) => (
                <MotiView
                  key={item.label}
                  from={{ opacity: 0, translateX: -10 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: "timing",
                    duration: 320,
                    delay: gi * 80 + ii * 55 + 240,
                  }}
                >
                  <Pressable
                    className="flex-row items-center px-4 py-3.5 active:bg-slate-50"
                    style={{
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
                        backgroundColor: item.bg,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <item.icon size={18} color={item.color} strokeWidth={2} />
                    </View>
                    <Text className="flex-1 text-[15px] font-semibold text-slate-900">
                      {item.label}
                    </Text>
                    <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
                  </Pressable>
                </MotiView>
              ))}
            </View>
          </MotiView>
        ))}

        {/* ── Sign out ── */}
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
          <Pressable onPress={handleLogout} disabled={loggingOut}>
            <MotiView
              animate={{
                backgroundColor: loggingOut ? "#FEE2E2" : "#FEF2F2",
                scale: loggingOut ? 0.98 : 1,
              }}
              transition={{ type: "spring", damping: 18, stiffness: 220 }}
              style={{
                height: 56,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "#FECACA",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AnimatePresence>
                {loggingOut ? (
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
                    <ActivityIndicator color="#EF4444" size="small" />
                    <Text className="text-red-500 text-[15px] font-bold">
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
                    <LogOut size={18} color="#EF4444" strokeWidth={2.5} />
                    <Text className="text-red-500 text-[15px] font-bold">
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
          <Text className="text-center text-slate-200 text-[11px] font-medium mt-6 tracking-wide">
            MedLearn · v1.0.0
          </Text>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
}
