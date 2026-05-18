/**
 * app/(studentDashboard)/classes/index.tsx
 * Batch list — real data from useStudentBatches.
 * NativeWind v4 + Moti.
 *
 * Route: classes/index → classes/[classId]   (classId = batchId)
 */

import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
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
  CheckCircle2,
  Clock,
} from "lucide-react-native";

import type { BatchWithSubjects } from "@/type/student.type";
import { useStudentBatches } from "@/hooks/useStdQuery";

// ─── Accent palette — cycle through when batch has no colour ─────────────────
const ACCENTS = [
  "#6366F1", "#10B981", "#F59E0B", "#EF4444",
  "#8B5CF6", "#06B6D4", "#F97316", "#EC4899",
];
const accentFor = (index: number) => ACCENTS[index % ACCENTS.length];

// ─── BatchCard ────────────────────────────────────────────────────────────────
interface BatchCardProps {
  batch: BatchWithSubjects;
  accent: string;
  index: number;
  onPress: () => void;
}

function BatchCard({ batch, accent, index, onPress }: BatchCardProps) {
  const totalTopics = batch.subjects.reduce(
    (sum, s) => sum + s._count.topics,
    0,
  );

  return (
    <MotiView
      from={{ opacity: 0, translateY: 14 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 370, delay: index * 80 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.88}
        className="bg-white rounded-2xl overflow-hidden mb-3 shadow-sm"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        {/* Accent top strip */}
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
                <Text
                  className="text-gray-400 text-xs mt-1"
                  numberOfLines={2}
                >
                  {batch.description}
                </Text>
              ) : null}
            </View>

            {/* Status badge */}
            <View
              className="px-2 py-1 rounded-full"
              style={{
                backgroundColor: batch.isActive
                  ? "#10B981" + "18"
                  : "#9CA3AF" + "18",
              }}
            >
              <Text
                style={{
                  color: batch.isActive ? "#10B981" : "#9CA3AF",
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
              <BookOpen size={13} color="#9CA3AF" />
              <Text className="text-gray-500 text-xs">
                {batch.subjects.length}{" "}
                {batch.subjects.length === 1 ? "subject" : "subjects"}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Clock size={13} color="#9CA3AF" />
              <Text className="text-gray-500 text-xs">
                {totalTopics} {totalTopics === 1 ? "topic" : "topics"}
              </Text>
            </View>
          </View>

          {/* Payment status + arrow */}
          <View className="flex-row items-center justify-between">
            <View
              className="px-2 py-0.5 rounded-full"
              style={{
                backgroundColor:
                  batch.paymentStatus === "paid"
                    ? "#10B981" + "15"
                    : "#F59E0B" + "15",
              }}
            >
              <Text
                style={{
                  color:
                    batch.paymentStatus === "paid" ? "#10B981" : "#F59E0B",
                  fontSize: 10,
                  fontWeight: "700",
                }}
              >
                {batch.paymentStatus === "paid" ? "✓ Paid" : "⚠ Unpaid"}
              </Text>
            </View>
            <ChevronRight size={18} color="#D1D5DB" />
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ClassesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const { data, isLoading, isError, refetch, isFetching } =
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

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#6366F1" />
        <Text className="text-gray-400 text-sm mt-3">Loading batches…</Text>
      </SafeAreaView>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (isError && batches.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center px-8">
        <AlertCircle size={40} color="#EF4444" />
        <Text className="text-gray-700 text-base font-semibold mt-3 text-center">
          Could not load batches
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          className="flex-row items-center gap-2 mt-5 bg-indigo-500 px-5 py-2.5 rounded-full"
        >
          <RefreshCw size={15} color="#fff" />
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
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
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

        {/* ── Search ──────────────────────────────────────────────────────── */}
        {batches.length > 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 380, delay: 60 }}
            className="mb-5"
          >
            <View
              className="flex-row items-center bg-white rounded-2xl px-4 py-3"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <Search size={18} color="#9CA3AF" />
              <TextInput
                className="flex-1 text-gray-900 text-sm ml-3"
                placeholder="Search batches or subjects…"
                placeholderTextColor="#9CA3AF"
                value={query}
                onChangeText={setQuery}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery("")}>
                  <X size={16} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
          </MotiView>
        )}

        {/* ── Refresh indicator (background refetch) ──────────────────────── */}
        {isFetching && !isLoading && (
          <View className="flex-row items-center justify-center gap-2 mb-3">
            <ActivityIndicator size="small" color="#6366F1" />
            <Text className="text-indigo-400 text-xs">Refreshing…</Text>
          </View>
        )}

        {/* ── Empty state ──────────────────────────────────────────────────── */}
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
              {data?.message ?? "Contact your institute to get enrolled."}
            </Text>
          </MotiView>
        ) : filtered.length === 0 ? (
          <View className="items-center py-12">
            <BookOpen size={36} color="#D1D5DB" />
            <Text className="text-gray-400 text-sm mt-3">
              No batches match "{query}"
            </Text>
          </View>
        ) : (
          /* ── Batch cards ──────────────────────────────────────────────── */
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