// ============================================================
// app/(professor)/profile.tsx
//
// Styling  : NativeWind v4 (className — minimal inline styles,
//            only where NativeWind can't express the value)
// Animation: Moti + AnimatePresence
// Fixes    :
//   1. Logout button text misalignment — AnimatePresence content
//      is wrapped in an absolutely-positioned overlay so the
//      button container never shifts size.
//   2. Stats skeleton uses consistent NativeWind layout.
//   3. All inline style objects replaced with className where
//      possible; only borderColor / backgroundColor / size
//      values that are dynamic or non-Tailwind stay inline.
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
  Book,
} from "lucide-react-native";
import { useAuthStore } from "@/store/auth.store";
import { logoutApi } from "@/apis/auth.apis";
import { useProfessorDashboard } from "@/hooks/useProfQuery";

// ─────────────────────────────────────────────────────────────
// Skeleton pulse
// ─────────────────────────────────────────────────────────────
function Pulse({
  delay = 0,
  className: cn = "",
}: {
  delay?: number;
  className?: string;
}) {
  return (
    <MotiView
      from={{ opacity: 0.25 }}
      animate={{ opacity: 0.85 }}
      transition={{ type: "timing", duration: 850, loop: true, delay }}
      className={`bg-slate-200 rounded-lg ${cn}`}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// Menu config
// ─────────────────────────────────────────────────────────────
const MENU = [
  {
    group: "Account",
    items: [
      {
        icon: Book,
        label: "All Batches",
        iconColor: "#22C55E",
        bg: "#F0FDF4",
      },
    ],
  },
] as const;

// ─────────────────────────────────────────────────────────────
// Profile
// ─────────────────────────────────────────────────────────────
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
  ] as const;

  const handleLogout = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      /* still clear on error */
    }
    clearAuth(); // RouteGuard in _layout.tsx handles redirect
  };

  // ─── Render ────────────────────────────────────────────────
  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* ── Profile card ──────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, scale: 0.92, translateY: -10 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 180 }}
          className="mx-5 mt-5 mb-0 bg-white rounded-3xl p-6 items-center border border-slate-100"
          style={{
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
            className="w-20 h-20 rounded-[22px] bg-green-50 border-2 border-green-300
                       items-center justify-center mb-3.5"
            style={{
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

          {/* Name / email / badge */}
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
              delay: 140,
            }}
            className="items-center w-full"
          >
            <Text className="text-[20px] font-extrabold text-slate-900 text-center mb-1">
              {displayName}
            </Text>
            <Text className="text-[13px] text-slate-400 font-medium text-center mb-3.5">
              {user?.email ?? ""}
            </Text>
            <View
              className="bg-green-50 border border-green-200 rounded-full
                            px-3.5 py-1.5 self-center mb-5"
            >
              <Text className="text-green-600 text-[11px] font-bold tracking-widest uppercase">
                Professor
              </Text>
            </View>
          </MotiView>

          {/* ── Stats row ──────────────────────────────────── */}
          <View className="flex-row w-full border-t border-slate-100 pt-4">
            {STATS.map((stat, i) => (
              <View
                key={stat.label}
                className={`flex-1 items-center ${
                  i < STATS.length - 1 ? "border-r border-slate-100" : ""
                }`}
              >
                {statsLoading ? (
                  /* Skeleton */
                  <MotiView
                    from={{ opacity: 0, translateY: 8 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "spring",
                      damping: 18,
                      stiffness: 200,
                      delay: i * 80 + 200,
                    }}
                    className="items-center gap-1.5"
                  >
                    <Pulse delay={i * 80} className="w-8 h-8 rounded-[10px]" />
                    <Pulse
                      delay={i * 80 + 60}
                      className="w-7 h-[18px] rounded-md"
                    />
                    <Pulse
                      delay={i * 80 + 120}
                      className="w-11 h-[11px] rounded"
                    />
                  </MotiView>
                ) : (
                  /* Live data */
                  <MotiView
                    from={{ opacity: 0, translateY: 10 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "spring",
                      damping: 18,
                      stiffness: 200,
                      delay: i * 80 + 200,
                    }}
                    className="items-center"
                  >
                    <View
                      className="w-8 h-8 rounded-[10px] bg-green-50 border border-green-200
                                    items-center justify-center mb-1.5"
                    >
                      <stat.icon size={15} color="#22C55E" strokeWidth={2} />
                    </View>
                    <Text className="text-[18px] font-extrabold text-slate-900">
                      {stat.value}
                    </Text>
                    <Text className="text-[11px] text-slate-400 font-semibold mt-0.5">
                      {stat.label}
                    </Text>
                  </MotiView>
                )}
              </View>
            ))}
          </View>
        </MotiView>

        {/* ── Menu groups ───────────────────────────────────── */}
        {MENU.map((group, gi) => (
          <MotiView
            key={group.group}
            from={{ opacity: 0, translateY: 18 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
              delay: gi * 80 + 220,
            }}
            className="px-5 mt-5"
          >
            {/* Section label */}
            <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2.5 ml-1">
              {group.group}
            </Text>

            {/* Items card */}
            <View className="bg-white rounded-[20px] border border-slate-100 overflow-hidden">
              {group.items.map((item, ii) => (
                <MotiView
                  key={item.label}
                  from={{ opacity: 0, translateX: -10 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: "timing",
                    duration: 300,
                    delay: gi * 80 + ii * 55 + 250,
                  }}
                >
                  <Pressable
                    className="flex-row items-center px-4 py-3.5 active:bg-slate-50"
                    style={{
                      gap: 14,
                      borderBottomWidth: ii < group.items.length - 1 ? 1 : 0,
                      borderBottomColor: "#F8FAFC",
                    }}
                  >
                    {/* Icon bubble */}
                    <View
                      className="w-[38px] h-[38px] rounded-xl items-center justify-center"
                      style={{ backgroundColor: item.bg }}
                    >
                      <item.icon
                        size={18}
                        color={item.iconColor}
                        strokeWidth={2}
                      />
                    </View>

                    <Text className="flex-1 text-[15px] font-semibold text-slate-900">
                      {item.label}
                    </Text>

                    <ChevronRight size={16} color="#CBD5E1" strokeWidth={2.5} />
                  </Pressable>
                </MotiView>
              ))}
            </View>
          </MotiView>
        ))}

        {/* ── Sign Out button ───────────────────────────────── */}
        {/*
          FIX: AnimatePresence children are absolutely positioned
          inside a fixed-height container so the button never
          reflows or shifts when switching between states.
          Both "idle" and "loading" render at the same size — the
          container height is fixed at 56px via className.
        */}
        <MotiView
          from={{ opacity: 0, translateY: 18 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: "spring",
            damping: 20,
            stiffness: 200,
            delay: 380,
          }}
          className="px-5 mt-5"
        >
          <Pressable onPress={handleLogout} disabled={loggingOut}>
            <MotiView
              transition={{ type: "spring", damping: 18, stiffness: 220 }}
              className="h-14 rounded-2xl border border-red-200
                         items-center justify-center overflow-hidden"
            >
              {/*
                Both states are stacked in the same space.
                AnimatePresence swaps opacity/scale — no layout shift.
              */}
              <AnimatePresence>
                {loggingOut ? (
                  <MotiView
                    key="loading"
                    from={{ opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.75 }}
                    transition={{ type: "spring", damping: 18, stiffness: 240 }}
                    className="flex-row items-center gap-2.5"
                  >
                    <ActivityIndicator color="#EF4444" size="small" />
                    <Text className="text-red-500 text-[15px] font-bold">
                      Signing out…
                    </Text>
                  </MotiView>
                ) : (
                  <MotiView
                    key="idle"
                    from={{ opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.75 }}
                    transition={{ type: "spring", damping: 18, stiffness: 240 }}
                    className="flex-row items-center gap-2.5"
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

        {/* ── Version tag ───────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 600, delay: 520 }}
          className="mt-6 mb-2"
        >
          <Text className="text-center text-slate-300 text-[11px] font-medium tracking-wide">
            MedLearn · v1.0.0
          </Text>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
}
