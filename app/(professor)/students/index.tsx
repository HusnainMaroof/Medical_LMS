import React, { useState } from "react";
import { View, Text, TextInput, Pressable, FlatList } from "react-native";
// This import is correct and will not cause the warning!
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  Search,
  Users,
  CreditCard,
  Ban,
  ChevronRight,
} from "lucide-react-native";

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

// ── shared data — imported by [studentId].tsx ──────────────
export type Student = {
  id: string;
  name: string;
  subject: string;
  avatar: string;
  paid: boolean;
  email: string;
  joinedDate: string;
};

export const STUDENTS: Student[] = [
  {
    id: "1",
    name: "Ali Hassan",
    subject: "Anatomy",
    avatar: "AH",
    paid: true,
    email: "ali@uni.edu",
    joinedDate: "Jan 2024",
  },
  {
    id: "2",
    name: "Sara Khan",
    subject: "Physiology",
    avatar: "SK",
    paid: true,
    email: "sara@uni.edu",
    joinedDate: "Jan 2024",
  },
  {
    id: "3",
    name: "Omar Farooq",
    subject: "Pharmacology",
    avatar: "OF",
    paid: false,
    email: "omar@uni.edu",
    joinedDate: "Feb 2024",
  },
  {
    id: "4",
    name: "Zara Ahmed",
    subject: "Anatomy",
    avatar: "ZA",
    paid: true,
    email: "zara@uni.edu",
    joinedDate: "Jan 2024",
  },
  {
    id: "5",
    name: "Hamza Malik",
    subject: "Pathology",
    avatar: "HM",
    paid: true,
    email: "hamza@uni.edu",
    joinedDate: "Mar 2024",
  },
  {
    id: "6",
    name: "Nida Hussain",
    subject: "Microbiology",
    avatar: "NH",
    paid: false,
    email: "nida@uni.edu",
    joinedDate: "Feb 2024",
  },
  {
    id: "7",
    name: "Bilal Sheikh",
    subject: "Anatomy",
    avatar: "BS",
    paid: false,
    email: "bilal@uni.edu",
    joinedDate: "Mar 2024",
  },
  {
    id: "8",
    name: "Ayesha Raza",
    subject: "Physiology",
    avatar: "AR",
    paid: true,
    email: "ayesha@uni.edu",
    joinedDate: "Jan 2024",
  },
  {
    id: "9",
    name: "Usman Tariq",
    subject: "Pharmacology",
    avatar: "UT",
    paid: false,
    email: "usman@uni.edu",
    joinedDate: "Apr 2024",
  },
  {
    id: "10",
    name: "Fatima Qureshi",
    subject: "Pathology",
    avatar: "FQ",
    paid: true,
    email: "fatima@uni.edu",
    joinedDate: "Jan 2024",
  },
];

type Tab = "all" | "paid" | "unpaid";

const AVATAR_COLORS = ["#DCFCE7", "#DBEAFE", "#FEF3C7", "#FCE7F3", "#EDE9FE"];
const AVATAR_TEXT = ["#16A34A", "#2563EB", "#D97706", "#BE185D", "#7C3AED"];

// ── student row ────────────────────────────────────────────
function StudentRow({ item, index }: { item: Student; index: number }) {
  const router = useRouter();
  const [pressed, setPressed] = useState(false);
  const colorIdx = index % AVATAR_COLORS.length;

  const handlePress = () => {
    Haptics.selectionAsync();
    // ✅ use href object — works regardless of group nesting
    router.push({
      pathname: "students/[studentId]",
      params: { studentId: item.id },
    } as any);
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 45 }}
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
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: AVATAR_COLORS[colorIdx],
              alignItems: "center",
              justifyContent: "center",
              marginRight: 14,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "800",
                color: AVATAR_TEXT[colorIdx],
              }}
            >
              {item.avatar}
            </Text>
          </View>

          {/* info */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: C.textPrimary,
                marginBottom: 3,
              }}
            >
              {item.name}
            </Text>
            <Text style={{ fontSize: 12, color: C.muted, fontWeight: "500" }}>
              {item.subject}
            </Text>
          </View>

          {/* paid badge */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              backgroundColor: item.paid ? C.greenFaint : C.redFaint,
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 5,
              marginRight: 10,
            }}
          >
            {item.paid ? (
              <CreditCard size={11} color={C.green} strokeWidth={2.5} />
            ) : (
              <Ban size={11} color={C.red} strokeWidth={2.5} />
            )}
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: item.paid ? C.green : C.red,
              }}
            >
              {item.paid ? "Paid" : "Unpaid"}
            </Text>
          </View>

          <ChevronRight size={16} color={C.muted} strokeWidth={2} />
        </MotiView>
      </Pressable>
    </MotiView>
  );
}

// ── screen ─────────────────────────────────────────────────
export default function StudentsIndex() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = STUDENTS.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.subject.toLowerCase().includes(search.toLowerCase());
    const matchTab =
      activeTab === "all" ? true : activeTab === "paid" ? s.paid : !s.paid;
    return matchSearch && matchTab;
  });

  const paidCount = STUDENTS.filter((s) => s.paid).length;
  const unpaidCount = STUDENTS.filter((s) => !s.paid).length;

  const TABS: { key: Tab; label: string; count: number }[] = [
    { key: "all", label: "All", count: STUDENTS.length },
    { key: "paid", label: "Paid", count: paidCount },
    { key: "unpaid", label: "Unpaid", count: unpaidCount },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        {/* ── header ── */}
        <MotiView
          from={{ opacity: 0, translateY: -12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 480 }}
          style={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 16 }}
        >
          {/* title row */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: 18,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: C.greenFaint,
                  borderWidth: 1,
                  borderColor: C.greenBorder,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Users size={22} color={C.green} strokeWidth={2} />
              </View>
              <View>
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: "800",
                    color: C.textPrimary,
                    letterSpacing: -0.4,
                  }}
                >
                  All Students
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: C.muted,
                    fontWeight: "500",
                    marginTop: 2,
                  }}
                >
                  {filtered.length} showing
                </Text>
              </View>
            </View>

            <View
              style={{
                backgroundColor: C.greenFaint,
                borderWidth: 1,
                borderColor: C.greenBorder,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: C.green, fontSize: 12, fontWeight: "700" }}>
                {STUDENTS.length} Total
              </Text>
            </View>
          </View>

          {/* search bar */}
          <MotiView
            animate={{ borderColor: searchFocused ? C.green : "#E8EAF0" }}
            transition={{ type: "timing", duration: 200 }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: C.card,
              borderRadius: 16,
              borderWidth: 1.5,
              paddingHorizontal: 14,
              height: 50,
              gap: 10,
              marginBottom: 16,
            }}
          >
            <Search
              size={18}
              color={searchFocused ? C.green : C.muted}
              strokeWidth={2}
            />
            <TextInput
              value={search}
              onChangeText={setSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search students or subjects..."
              placeholderTextColor="#C4CADA"
              style={{
                flex: 1,
                fontSize: 14,
                fontWeight: "500",
                color: C.textPrimary,
              }}
            />
          </MotiView>

          {/* ── tabs ── */}
          <View
            style={{
              flexDirection: "row",
              backgroundColor: C.mutedLight,
              borderRadius: 16,
              padding: 4,
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => {
                    setActiveTab(tab.key);
                    Haptics.selectionAsync();
                  }}
                  style={{ flex: 1 }}
                >
                  <MotiView
                    animate={{
                      // ✅ Active: Green | Inactive: White (C.card)
                      backgroundColor: active ? C.green : C.card,
                      scale: active ? 1 : 0.97,
                    }}
                    transition={{ type: "spring", damping: 18, stiffness: 220 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      paddingVertical: 10,
                      borderRadius: 13,
                      // ✅ Neutral shadow that is stronger when active, subtle when inactive
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: active ? 3 : 1 },
                      shadowOpacity: active ? 0.2 : 0.05,
                      shadowRadius: active ? 6 : 2,
                      elevation: active ? 3 : 1,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "700",
                        // ✅ Active: White | Inactive: Black (C.textPrimary)
                        color: active ? "#FFFFFF" : C.textPrimary,
                      }}
                    >
                      {tab.label}
                    </Text>
                    <View
                      style={{
                        // ✅ Bubble matches active/inactive look
                        backgroundColor: active
                          ? "rgba(255,255,255,0.25)"
                          : C.bg,
                        borderRadius: 8,
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          // ✅ Bubble Text matches active/inactive
                          color: active ? "#FFFFFF" : C.textPrimary,
                        }}
                      >
                        {tab.count}
                      </Text>
                    </View>
                  </MotiView>
                </Pressable>
              );
            })}
          </View>
        </MotiView>

        {/* ── list ── */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingTop: 60, gap: 10 }}>
              <Users size={40} color={C.mutedLight} strokeWidth={1.5} />
              <Text style={{ color: C.muted, fontSize: 14, fontWeight: "600" }}>
                No students found
              </Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <StudentRow item={item} index={index} />
          )}
        />
      </View>
    </SafeAreaView>
  );
}
