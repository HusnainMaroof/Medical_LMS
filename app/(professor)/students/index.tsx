// ============================================================
// app/(professor)/students/index.tsx
// FIX: replaced hardcoded STUDENTS mock with real API data
//      from useProfessorStudents() + useDeleteStudent()
// ============================================================

import React, { useState, useMemo } from "react";
import {
  View, Text, TextInput, Pressable,
  FlatList, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  Search, Users, CreditCard, Ban,
  ChevronRight, WifiOff, Trash2,
} from "lucide-react-native";
import { useProfessorStudents, useDeleteStudent } from "@/hooks/useProfQuery";
import type { ProfessorStudent } from "@/type/professor.type";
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

type Tab = "all" | "paid" | "unpaid";

const AVATAR_COLORS = ["#DCFCE7", "#DBEAFE", "#FEF3C7", "#FCE7F3", "#EDE9FE"];
const AVATAR_TEXT   = ["#16A34A", "#2563EB", "#D97706", "#BE185D", "#7C3AED"];

// ── student row ────────────────────────────────────────────
function StudentRow({
  item,
  index,
  onDelete,
}: {
  item: ProfessorStudent;
  index: number;
  onDelete: (id: string, name: string) => void;
}) {
  const router  = useRouter();
  const [pressed, setPressed] = useState(false);

  const colorIdx    = index % AVATAR_COLORS.length;
  const initials    = item.fullName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const enrollment  = item.enrollments?.[0];
  const isPaid      = enrollment?.paymentStatus === "paid";
  const batchName   = enrollment?.batch?.name ?? "—";

  const handlePress = () => {
    Haptics.selectionAsync();
    router.push({
      pathname: "/(professor)/students/[studentId]",
      params: { studentId: item.id },
    } as any);
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: 14 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 340, delay: index * 40 }}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
      >
        <MotiView
          animate={{ scale: pressed ? 0.98 : 1 }}
          transition={{ type: "spring", damping: 18, stiffness: 260 }}
          style={{
            backgroundColor: C.card,
            borderRadius: 18,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: C.cardBorder,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 6,
            elevation: 1,
            marginBottom: 10,
          }}
        >
          {/* avatar */}
          <View
            style={{
              width: 48, height: 48, borderRadius: 14,
              backgroundColor: AVATAR_COLORS[colorIdx],
              alignItems: "center", justifyContent: "center",
              marginRight: 14,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "800", color: AVATAR_TEXT[colorIdx] }}>
              {initials}
            </Text>
          </View>

          {/* info */}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: C.textPrimary, marginBottom: 2 }} numberOfLines={1}>
              {item.fullName}
            </Text>
            <Text style={{ fontSize: 12, color: C.muted, fontWeight: "500" }} numberOfLines={1}>
              {batchName} · {item.studentCode}
            </Text>
          </View>

          {/* paid badge */}
          <View
            style={{
              flexDirection: "row", alignItems: "center", gap: 4,
              backgroundColor: isPaid ? C.greenFaint : C.redFaint,
              borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5,
              marginRight: 8,
            }}
          >
            {isPaid
              ? <CreditCard size={11} color={C.green} strokeWidth={2.5} />
              : <Ban size={11} color={C.red} strokeWidth={2.5} />
            }
            <Text style={{ fontSize: 11, fontWeight: "700", color: isPaid ? C.green : C.red }}>
              {isPaid ? "Paid" : "Unpaid"}
            </Text>
          </View>

          {/* delete */}
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onDelete(item.id, item.fullName);
            }}
            hitSlop={10}
            style={{ padding: 4, marginRight: 4 }}
          >
            <Trash2 size={16} color={C.muted} strokeWidth={2} />
          </Pressable>

          <ChevronRight size={16} color={C.muted} strokeWidth={2} />
        </MotiView>
      </Pressable>
    </MotiView>
  );
}

// ── screen ─────────────────────────────────────────────────
export default function StudentsIndex() {
  const [search,        setSearch]        = useState("");
  const [activeTab,     setActiveTab]     = useState<Tab>("all");
  const [searchFocused, setSearchFocused] = useState(false);

  const { data: students = [], isLoading, isError, refetch } = useProfessorStudents();
  const { mutate: deleteStudent } = useDeleteStudent();

  const handleDelete = (studentId: string, name: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "Delete Student",
      `Remove ${name} from your LMS? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteStudent(studentId, {
              onSuccess: () => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Toast.show({ type: "success", text1: "Student removed" });
              },
              onError: (err: any) => {
                Toast.show({
                  type: "error",
                  text1: "Failed to delete",
                  text2: err?.response?.data?.message ?? "Something went wrong",
                });
              },
            });
          },
        },
      ],
    );
  };

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = search.toLowerCase();
      const matchSearch =
        s.fullName.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q) ||
        s.enrollments?.[0]?.batch?.name?.toLowerCase().includes(q);

      const enrollment = s.enrollments?.[0];
      const isPaid     = enrollment?.paymentStatus === "paid";
      const matchTab   =
        activeTab === "all" ? true :
        activeTab === "paid" ? isPaid : !isPaid;

      return matchSearch && matchTab;
    });
  }, [students, search, activeTab]);

  const paidCount   = students.filter((s) => s.enrollments?.[0]?.paymentStatus === "paid").length;
  const unpaidCount = students.filter((s) => s.enrollments?.[0]?.paymentStatus !== "paid").length;

  const TABS: { key: Tab; label: string; count: number }[] = [
    { key: "all",    label: "All",    count: students.length },
    { key: "paid",   label: "Paid",   count: paidCount       },
    { key: "unpaid", label: "Unpaid", count: unpaidCount     },
  ];

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={C.green} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg, alignItems: "center", justifyContent: "center", gap: 16 }}>
        <WifiOff size={36} color={C.muted} strokeWidth={1.5} />
        <Text style={{ color: C.muted, fontSize: 14, fontWeight: "600" }}>Could not load students</Text>
        <Pressable
          onPress={() => refetch()}
          style={{ backgroundColor: C.green, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        {/* header */}
        <MotiView
          from={{ opacity: 0, translateY: -12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 440 }}
          style={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 16 }}
        >
          {/* title row */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{
                width: 44, height: 44, borderRadius: 14,
                backgroundColor: C.greenFaint, borderWidth: 1,
                borderColor: C.greenBorder, alignItems: "center", justifyContent: "center",
              }}>
                <Users size={22} color={C.green} strokeWidth={2} />
              </View>
              <View>
                <Text style={{ fontSize: 22, fontWeight: "800", color: C.textPrimary, letterSpacing: -0.4 }}>
                  All Students
                </Text>
                <Text style={{ fontSize: 13, color: C.muted, fontWeight: "500", marginTop: 2 }}>
                  {filtered.length} showing
                </Text>
              </View>
            </View>
            <View style={{
              backgroundColor: C.greenFaint, borderWidth: 1,
              borderColor: C.greenBorder, paddingHorizontal: 12,
              paddingVertical: 6, borderRadius: 12,
            }}>
              <Text style={{ color: C.green, fontSize: 12, fontWeight: "700" }}>
                {students.length} Total
              </Text>
            </View>
          </View>

          {/* search */}
          <MotiView
            animate={{ borderColor: searchFocused ? C.green : "#E8EAF0" }}
            transition={{ type: "timing", duration: 200 }}
            style={{
              flexDirection: "row", alignItems: "center",
              backgroundColor: C.card, borderRadius: 16,
              borderWidth: 1.5, paddingHorizontal: 14,
              height: 50, gap: 10, marginBottom: 16,
            }}
          >
            <Search size={18} color={searchFocused ? C.green : C.muted} strokeWidth={2} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search by name, code or batch..."
              placeholderTextColor="#C4CADA"
              style={{ flex: 1, fontSize: 14, fontWeight: "500", color: C.textPrimary }}
            />
          </MotiView>

          {/* tabs */}
          <View style={{ flexDirection: "row", backgroundColor: C.mutedLight, borderRadius: 16, padding: 4 }}>
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => { setActiveTab(tab.key); Haptics.selectionAsync(); }}
                  style={{ flex: 1 }}
                >
                  <MotiView
                    animate={{ backgroundColor: active ? C.green : C.card, scale: active ? 1 : 0.97 }}
                    transition={{ type: "spring", damping: 18, stiffness: 220 }}
                    style={{
                      flexDirection: "row", alignItems: "center",
                      justifyContent: "center", gap: 6,
                      paddingVertical: 10, borderRadius: 13,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: active ? 3 : 1 },
                      shadowOpacity: active ? 0.15 : 0.04,
                      shadowRadius: active ? 6 : 2,
                      elevation: active ? 3 : 1,
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: "700", color: active ? "#fff" : C.textPrimary }}>
                      {tab.label}
                    </Text>
                    <View style={{
                      backgroundColor: active ? "rgba(255,255,255,0.25)" : C.bg,
                      borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2,
                    }}>
                      <Text style={{ fontSize: 11, fontWeight: "700", color: active ? "#fff" : C.textPrimary }}>
                        {tab.count}
                      </Text>
                    </View>
                  </MotiView>
                </Pressable>
              );
            })}
          </View>
        </MotiView>

        {/* list */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingTop: 60, gap: 10 }}>
              <Users size={40} color={C.mutedLight} strokeWidth={1.5} />
              <Text style={{ color: C.muted, fontSize: 14, fontWeight: "600" }}>No students found</Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <StudentRow item={item} index={index} onDelete={handleDelete} />
          )}
        />
      </View>
    </SafeAreaView>
  );
}