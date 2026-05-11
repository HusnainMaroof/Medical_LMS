import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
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
  Video,
  BookOpen,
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
  red: "#EF4444",
  redFaint: "#FEF2F2",
  redBorder: "#FECACA",
  muted: "#94A3B8",
  mutedLight: "#E2E8F0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
};

const STATS = [
  { label: "Classes", value: "12", icon: BookOpen },
  { label: "Lectures", value: "86", icon: Video },
  { label: "Students", value: "240", icon: Users },
];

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

export default function Profile() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const displayName = user?.name ?? user?.email?.split("@")[0] ?? "Professor";

  const handleLogout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    logout();
    router.replace("/(auth)/login" as any);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* ── Profile Card ─────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", damping: 18, stiffness: 180 }}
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
          <View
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
            <Text style={{ fontSize: 26, fontWeight: "800", color: C.green }}>
              {displayName.substring(0, 2).toUpperCase()}
            </Text>
          </View>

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
            {user?.email ?? "professor@medlearn.com"}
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

          {/* Stats */}
          <View
            style={{
              flexDirection: "row",
              width: "100%",
              borderTopWidth: 1,
              borderTopColor: C.cardBorder,
              paddingTop: 16,
            }}
          >
            {STATS.map((s, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRightWidth: i < STATS.length - 1 ? 1 : 0,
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
              </View>
            ))}
          </View>
        </MotiView>

        {/* ── Menu Groups ───────────────────────────────────── */}
        {MENU.map((group, gi) => (
          <MotiView
            key={group.group}
            from={{ opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: gi * 80 + 120 }}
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
                <Pressable
                  key={item.label}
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
                  <ChevronRight size={16} color="#E2E8F0" strokeWidth={2.5} />
                </Pressable>
              ))}
            </View>
          </MotiView>
        ))}

        {/* ── Sign Out ─────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400, delay: 300 }}
          style={{ paddingHorizontal: 22 }}
        >
          <Pressable
            onPress={handleLogout}
            style={{
              height: 56,
              borderRadius: 16,
              backgroundColor: C.redFaint,
              borderWidth: 1,
              borderColor: C.redBorder,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 10,
            }}
          >
            <LogOut size={18} color={C.red} strokeWidth={2.5} />
            <Text style={{ color: C.red, fontSize: 15, fontWeight: "700" }}>
              Sign Out
            </Text>
          </Pressable>
        </MotiView>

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
          MedLearn · HIPAA Compliant · v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
