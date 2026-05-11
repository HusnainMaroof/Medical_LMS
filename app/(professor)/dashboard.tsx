import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import {
  BookOpen,
  Users,
  Video,
  TrendingUp,
  ChevronRight,
  Clock,
} from "lucide-react-native";
import { useAuth } from "@/context/AppContext";
import { useRouter } from "expo-router";

// ── tokens (matches students theme) ──────────────────────────────────────────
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
};

const STATS = [
  {
    label: "Subjects",
    value: "12",
    icon: BookOpen,
    color: "#22C55E",
    bg: "#F0FDF4",
  },
  {
    label: "Lectures",
    value: "86",
    icon: Video,
    color: "#0EA5E9",
    bg: "#E0F2FE",
  },
  {
    label: "Students",
    value: "240",
    icon: Users,
    color: "#8B5CF6",
    bg: "#EDE9FE",
  },
  {
    label: "This Week",
    value: "4",
    icon: TrendingUp,
    color: "#F59E0B",
    bg: "#FEF3C7",
  },
];

const RECENT = [
  { title: "Anatomy — Week 3", time: "2h ago" },
  { title: "Pharmacology Intro", time: "Yesterday" },
  { title: "Physiology — Lecture 5", time: "2 days ago" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const displayName = user?.name ?? user?.email?.split("@")[0] ?? "Professor";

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
            Good morning 👋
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
          {STATS.map((s, i) => (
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

        {/* ── Recent Uploads ───────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 450, delay: 200 }}
        >
          {/* Section header */}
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
              Recent Uploads
            </Text>
            <Pressable onPress={() => router.push("/students" as any)}>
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

          {/* Upload rows */}
          <View style={{ gap: 10 }}>
            {RECENT.map((r, i) => (
              <MotiView
                key={i}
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
                  {/* Icon */}
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: C.greenFaint,
                      borderWidth: 1,
                      borderColor: C.greenBorder,
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 14,
                    }}
                  >
                    <Video size={20} color={C.green} strokeWidth={2} />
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
                    >
                      {r.title}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 5,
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
                        {r.time}
                      </Text>
                    </View>
                  </View>

                  <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
                </Pressable>
              </MotiView>
            ))}
          </View>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
}
