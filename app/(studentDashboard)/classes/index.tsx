/**
 * app/(studentDashboard)/classes/index.tsx
 *
 * Batch list — real data from useStudentBatches.
 * NativeWind v4 + Moti. No emoji in UI.
 * Fixed: useStudentQuery (not useStdQuery)
 *
 * Flow: classes/index → classes/[classId]  (classId = batchId)
 */

import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MotiView } from "moti";
import {
  Search,
  X,
  BookOpen,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Clock,
  CheckCircle2,
  Layers,
  CreditCard,
} from "lucide-react-native";

import type { BatchWithSubjects } from "@/type/student.type";
import { useStudentBatches } from "@/hooks/useStdQuery";

// ─── Icon colors ──────────────────────────────────────────────
const IC = {
  indigo: "#6366F1",
  green: "#10B981",
  amber: "#F59E0B",
  red: "#EF4444",
  muted: "#9CA3AF",
  sub: "#6B7280",
  white: "#FFFFFF",
} as const;

// ─── Accent palette — cycles per card index ───────────────────
const ACCENTS = [
  "#6366F1",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#06B6D4",
  "#F97316",
  "#EC4899",
] as const;
const accentFor = (i: number) => ACCENTS[i % ACCENTS.length];

// ─────────────────────────────────────────────────────────────
// BatchCard
// Top accent strip colour cycles per index.
// Payment status badge uses CheckCircle2 / CreditCard icons — no emoji.
// ─────────────────────────────────────────────────────────────
interface BatchCardProps {
  batch: BatchWithSubjects;
  accent: string;
  index: number;
  onPress: () => void;
}

function BatchCard({ batch, accent, index, onPress }: BatchCardProps) {
  const isPaid = batch.paymentStatus === "paid";

  const totalTopics = batch.subjects.reduce(
    (sum, s) => sum + s._count.topics,
    0,
  );

  return (
    <MotiView
      from={{ opacity: 0, translateY: 14 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 370, delay: index * 80 }}
      className="mb-3"
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.88}
        style={[
          Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
            },
          }),
        ]}
        className="bg-white rounded-2xl overflow-hidden elevation-sm"
      >
        {/* Accent top strip — dynamic colour, must be inline */}
        <View style={{ height: 4, backgroundColor: accent }} />

        <View className="p-4">
          {/* Title row */}
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1 mr-3">
              <Text
                className="text-gray-900 text-base font-bold leading-snug"
                numberOfLines={2}
              >
                {batch.name}
              </Text>
              {batch.description ? (
                <Text className="text-gray-400 text-xs mt-1" numberOfLines={2}>
                  {batch.description}
                </Text>
              ) : null}
            </View>

            {/* Active / Inactive badge */}
            <View
              style={{
                backgroundColor: batch.isActive
                  ? IC.green + "18"
                  : IC.muted + "18",
              }}
              className="px-2 py-1 rounded-full"
            >
              <Text
                style={{
                  color: batch.isActive ? IC.green : IC.muted,
                  fontSize: 10,
                  fontWeight: "700",
                }}
              >
                {batch.isActive ? "Active" : "Inactive"}
              </Text>
            </View>
          </View>

          {/* Stats row */}
          <View className="flex-row items-center gap-4 mb-3">
            <View className="flex-row items-center gap-1.5">
              <BookOpen size={13} color={IC.muted} />
              <Text className="text-gray-500 text-xs">
                {batch.subjects.length}{" "}
                {batch.subjects.length === 1 ? "subject" : "subjects"}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Clock size={13} color={IC.muted} />
              <Text className="text-gray-500 text-xs">
                {totalTopics} {totalTopics === 1 ? "topic" : "topics"}
              </Text>
            </View>
          </View>

          {/* Payment status + chevron */}
          <View className="flex-row items-center justify-between">
            <View
              style={{
                backgroundColor: isPaid ? IC.green + "15" : IC.amber + "15",
              }}
              className="flex-row items-center gap-1 px-2 py-[3px] rounded-full"
            >
              {isPaid ? (
                <CheckCircle2 size={11} color={IC.green} />
              ) : (
                <CreditCard size={11} color={IC.amber} />
              )}
              <Text
                style={{
                  color: isPaid ? IC.green : IC.amber,
                  fontSize: 10,
                  fontWeight: "700",
                }}
              >
                {isPaid ? "Paid" : "Unpaid"}
              </Text>
            </View>

            <ChevronRight size={18} color="#D1D5DB" />
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// ClassesScreen
// ─────────────────────────────────────────────────────────────
export default function ClassesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const { data, isLoading, isError, refetch, isRefetching } =
    useStudentBatches();

  const batches = data?.batches ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return batches;
    return batches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q) ||
        b.subjects.some((s) => s.name.toLowerCase().includes(q)),
    );
  }, [query, batches]);

  // ── Loading ────────────────────────────────────────────────
  if (isLoading && !data) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color={IC.indigo} />
        <Text className="text-gray-400 text-sm mt-3">Loading batches…</Text>
      </SafeAreaView>
    );
  }

  // ── Error (no cache) ───────────────────────────────────────
  if (isError && batches.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center px-8">
        <AlertCircle size={40} color={IC.red} />
        <Text className="text-gray-700 text-base font-semibold mt-3 text-center">
          Could not load batches
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          className="flex-row items-center gap-2 mt-5 bg-indigo-500 px-5 py-2.5 rounded-full"
        >
          <RefreshCw size={15} color={IC.white} />
          <Text className="text-white text-sm font-semibold">Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={IC.indigo}
            colors={[IC.indigo]}
          />
        }
      >
        {/* ── Header ────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
          className="pt-4 pb-4"
        >
          <Text className="text-gray-900 text-2xl font-bold">My Batches</Text>
          <Text className="text-gray-400 text-sm mt-1">
            {batches.length === 0
              ? "No batches enrolled yet"
              : `${batches.length} ${batches.length === 1 ? "batch" : "batches"} enrolled`}
          </Text>
        </MotiView>

        {/* ── Search bar ────────────────────────────────────── */}
        {batches.length > 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 380, delay: 60 }}
            className="mb-5"
          >
            <View
              style={Platform.select({
                ios: {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                },
              })}
              className="flex-row items-center bg-white rounded-2xl px-4 py-3 elevation-xs"
            >
              <Search size={18} color={IC.muted} />
              <TextInput
                className="flex-1 text-gray-900 text-sm ml-3 p-0"
                placeholder="Search batches or subjects…"
                placeholderTextColor={IC.muted}
                value={query}
                onChangeText={setQuery}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery("")} hitSlop={8}>
                  <X size={16} color={IC.muted} />
                </TouchableOpacity>
              )}
            </View>
          </MotiView>
        )}

        {/* ── Empty (no enrollments) ────────────────────────── */}
        {batches.length === 0 ? (
          <MotiView
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "timing", duration: 400 }}
            className="items-center py-16"
          >
            <BookOpen size={48} color="#D1D5DB" />
            <Text className="text-gray-500 text-base font-semibold mt-4">
              No batches yet
            </Text>
            <Text className="text-gray-400 text-sm text-center mt-1">
              {data?.message ?? "Contact your professor to get enrolled."}
            </Text>
          </MotiView>
        ) : filtered.length === 0 ? (
          /* ── No search results ──────────────────────────── */
          <View className="items-center py-12">
            <Layers size={36} color="#D1D5DB" />
            <Text className="text-gray-400 text-sm mt-3">
              No batches match "{query}"
            </Text>
          </View>
        ) : (
          /* ── Batch cards ────────────────────────────────── */
          filtered.map((batch, i) => (
            <BatchCard
              key={batch.id}
              batch={batch}
              accent={accentFor(i)}
              index={i}
              onPress={() =>
                router.push({
                  pathname: "/(studentDashboard)/classes/[classId]",
                  params: { classId: batch.id },
                })
              }
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
