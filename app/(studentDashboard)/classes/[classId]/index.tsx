/**
 * app/(studentDashboard)/classes/[classId]/index.tsx
 * Batch detail — subjects accordion → topics list.
 * Real data from useStudentBatchDetail.
 * NativeWind v4 + Moti.
 *
 * classId = batchId
 * Tapping a topic → classes/[classId]/[topicId]
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MotiView } from "moti";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Layers,
  Video,
} from "lucide-react-native";

import type { SubjectWithTopics, TopicSummary } from "@/type/student.type";
import { useStudentBatchDetail } from "@/hooks/useStdQuery";

// ─── Accent palette ───────────────────────────────────────────────────────────
const ACCENTS = [
  "#6366F1",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#06B6D4",
  "#F97316",
  "#EC4899",
];
const accentFor = (i: number) => ACCENTS[i % ACCENTS.length];

// ─── TopicRow ─────────────────────────────────────────────────────────────────
interface TopicRowProps {
  topic: TopicSummary;
  accent: string;
  index: number;
  onPress: () => void;
}

function TopicRow({ topic, accent, index, onPress }: TopicRowProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -10 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 280, delay: index * 55 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        className="bg-gray-50 rounded-xl px-4 py-3 mb-2 flex-row items-center"
        style={{ borderLeftWidth: 3, borderLeftColor: accent + "80" }}
      >
        <View
          className="w-8 h-8 rounded-lg items-center justify-center mr-3"
          style={{ backgroundColor: accent + "15" }}
        >
          <Layers size={16} color={accent} />
        </View>
        <View className="flex-1">
          <Text
            className="text-gray-800 text-sm font-semibold"
            numberOfLines={2}
          >
            {topic.name}
          </Text>
          <View className="flex-row items-center gap-1 mt-0.5">
            <Video size={11} color="#9CA3AF" />
            <Text className="text-gray-400 text-xs">
              {topic._count.lectures}{" "}
              {topic._count.lectures === 1 ? "lecture" : "lectures"}
            </Text>
          </View>
        </View>
        <ChevronRight size={16} color="#D1D5DB" />
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── SubjectAccordion ─────────────────────────────────────────────────────────
interface SubjectAccordionProps {
  subject: SubjectWithTopics;
  accent: string;
  subjectIndex: number;
  isOpen: boolean;
  onToggle: () => void;
  onTopicPress: (topicId: string) => void;
}

function SubjectAccordion({
  subject,
  accent,
  subjectIndex,
  isOpen,
  onToggle,
  onTopicPress,
}: SubjectAccordionProps) {
  const totalLectures = subject.topics.reduce(
    (sum, t) => sum + t._count.lectures,
    0,
  );

  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: subjectIndex * 70 }}
      className="mb-3"
    >
      {/* Subject header */}
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.85}
        className="flex-row items-center bg-white rounded-2xl px-4 py-3.5"
        style={{
          borderLeftWidth: 4,
          borderLeftColor: accent,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <View
          className="w-10 h-10 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: accent + "18" }}
        >
          <BookOpen size={20} color={accent} />
        </View>

        <View className="flex-1">
          <Text className="text-gray-900 text-base font-bold">
            {subject.name}
          </Text>
          <Text className="text-gray-400 text-xs mt-0.5">
            {subject.topics.length}{" "}
            {subject.topics.length === 1 ? "topic" : "topics"} · {totalLectures}{" "}
            {totalLectures === 1 ? "lecture" : "lectures"}
          </Text>
        </View>

        {isOpen ? (
          <ChevronDown size={18} color="#9CA3AF" />
        ) : (
          <ChevronRight size={18} color="#9CA3AF" />
        )}
      </TouchableOpacity>

      {/* Topics list */}
      {isOpen && (
        <MotiView
          from={{ opacity: 0, translateY: -6 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 260 }}
          className="mt-2 ml-3 mr-1"
        >
          {subject.topics.length === 0 ? (
            <View className="items-center py-4">
              <Text className="text-gray-400 text-xs">No topics yet</Text>
            </View>
          ) : (
            subject.topics.map((topic, ti) => (
              <TopicRow
                key={topic.id}
                topic={topic}
                accent={accent}
                index={ti}
                onPress={() => onTopicPress(topic.id)}
              />
            ))
          )}
        </MotiView>
      )}
    </MotiView>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function BatchDetailScreen() {
  const { classId } = useLocalSearchParams<{ classId: string }>();
  const router = useRouter();

  const {
    data: batch,
    isLoading,
    isError,
    refetch,
  } = useStudentBatchDetail(classId ?? "");

  // Open first subject by default once data loads
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(
    new Set(),
  );

  // Auto-open first subject when data arrives
  const firstSubjectId = batch?.subjects?.[0]?.id;
  React.useEffect(() => {
    if (firstSubjectId && expandedSubjects.size === 0) {
      setExpandedSubjects(new Set([firstSubjectId]));
    }
  }, [firstSubjectId]);

  const toggleSubject = useCallback((subjectId: string) => {
    setExpandedSubjects((prev) => {
      const next = new Set(prev);
      next.has(subjectId) ? next.delete(subjectId) : next.add(subjectId);
      return next;
    });
  }, []);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#6366F1" />
        <Text className="text-gray-400 text-sm mt-3">Loading batch…</Text>
      </SafeAreaView>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError || !batch) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="px-5 pt-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-gray-200 items-center justify-center mb-4"
          >
            <ArrowLeft size={18} color="#374151" />
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center px-8">
          <AlertCircle size={40} color="#EF4444" />
          <Text className="text-gray-700 text-base font-semibold mt-3 text-center">
            Could not load batch
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="flex-row items-center gap-2 mt-5 bg-indigo-500 px-5 py-2.5 rounded-full"
          >
            <RefreshCw size={15} color="#fff" />
            <Text className="text-white text-sm font-semibold">Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const totalTopics = batch.subjects.reduce(
    (sum, s) => sum + s.topics.length,
    0,
  );
  const totalLectures = batch.subjects.reduce(
    (sum, s) => sum + s.topics.reduce((ts, t) => ts + t._count.lectures, 0),
    0,
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero header ───────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 400 }}
          className="px-5 pt-4 pb-6"
          style={{ backgroundColor: "#6366F1" }}
        >
          {/* Back */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-white/20 items-center justify-center mb-5"
          >
            <ArrowLeft size={18} color="#fff" />
          </TouchableOpacity>

          {/* Payment badge */}
          <View
            className="self-start rounded-full px-3 py-1 mb-3"
            style={{
              backgroundColor:
                batch.paymentStatus === "paid"
                  ? "rgba(16,185,129,0.25)"
                  : "rgba(245,158,11,0.25)",
            }}
          >
            <Text
              style={{
                color: batch.paymentStatus === "paid" ? "#6EE7B7" : "#FDE68A",
                fontSize: 11,
                fontWeight: "700",
              }}
            >
              {batch.paymentStatus === "paid" ? "✓ Paid" : "⚠ Unpaid"}
            </Text>
          </View>

          <Text className="text-white text-2xl font-bold leading-snug mb-2">
            {batch.name}
          </Text>
          {batch.description ? (
            <Text className="text-white/70 text-sm mb-5">
              {batch.description}
            </Text>
          ) : null}

          {/* Stats pills */}
          <View className="flex-row gap-3">
            {[
              { label: "Subjects", value: batch.subjects.length },
              { label: "Topics", value: totalTopics },
              { label: "Lectures", value: totalLectures },
            ].map((stat) => (
              <View
                key={stat.label}
                className="bg-white/15 rounded-xl px-3 py-2 items-center"
              >
                <Text className="text-white text-lg font-bold">
                  {stat.value}
                </Text>
                <Text className="text-white/60 text-xs">{stat.label}</Text>
              </View>
            ))}
          </View>
        </MotiView>

        {/* ── Subjects accordion ────────────────────────────────────────── */}
        <View className="px-5 pt-5">
          <Text className="text-gray-900 text-base font-bold mb-4">
            Subjects
          </Text>

          {batch.subjects.length === 0 ? (
            <View className="items-center py-12">
              <BookOpen size={40} color="#D1D5DB" />
              <Text className="text-gray-400 text-sm mt-3">
                No subjects in this batch yet
              </Text>
            </View>
          ) : (
            batch.subjects.map((subject, si) => (
              <SubjectAccordion
                key={subject.id}
                subject={subject}
                accent={accentFor(si)}
                subjectIndex={si}
                isOpen={expandedSubjects.has(subject.id)}
                onToggle={() => toggleSubject(subject.id)}
                onTopicPress={(topicId) =>
                  router.push({
                    pathname:
                      "/(studentDashboard)/classes/[classId]/[topicId]" as any,
                    params: { classId, topicId },
                  })
                }
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
