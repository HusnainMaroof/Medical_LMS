/**
 * app/(studentDashboard)/classes/[classId]/[topicId]/index.tsx
 * Topic detail — lectures list with lock icons + download.
 * Real data from useStudentTopicDetail.
 * NativeWind v4 + Moti + MMKV sync.
 *
 * classId = batchId   (for breadcrumb / back navigation)
 * topicId = topicId
 */

import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  ArrowLeft,
  Lock,
  PlayCircle,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileText,
  Link,
  File,
} from "lucide-react-native";

import type { LectureSummary } from "@/type/student.type";
import {
  getCompletedLectures,
  getDownloadedLectures,
  toggleDownload,
  setDownloadProgress as saveDownloadProgress,
  clearDownloadProgress,
} from "@/utils/storage";
import { useStudentTopicDetail } from "@/hooks/useStdQuery";

// ─── Download simulation ──────────────────────────────────────────────────────
function simulateDownload(
  lectureId: string,
  onProgress: (p: number) => void,
  onDone: () => void,
): () => void {
  let cancelled = false;
  let progress = 0;

  const tick = () => {
    if (cancelled) return;
    const chunk = 2 + Math.random() * 6;
    progress = Math.min(progress + chunk, 100);
    saveDownloadProgress(lectureId, progress);
    onProgress(progress);
    if (progress >= 100) {
      onDone();
    } else {
      setTimeout(tick, 120 + Math.random() * 100);
    }
  };

  setTimeout(tick, 200);
  return () => {
    cancelled = true;
  };
}

// ─── Content type icon ────────────────────────────────────────────────────────
function contentTypeIcon(count: number) {
  // We only have _count.contents — icon is generic PlayCircle
  return count;
}

// ─── LectureRow ───────────────────────────────────────────────────────────────
interface LectureRowProps {
  lecture: LectureSummary;
  isPaid: boolean; // student payment status
  isCompleted: boolean;
  isDownloaded: boolean;
  downloadProgress: number | null;
  index: number;
  onPress: () => void;
  onDownloadToggle: () => void;
}

function LectureRow({
  lecture,
  isPaid,
  isCompleted,
  isDownloaded,
  downloadProgress,
  index,
  onPress,
  onDownloadToggle,
}: LectureRowProps) {
  const isLocked = !lecture.isFree && !isPaid;
  const isDownloading =
    downloadProgress !== null && downloadProgress < 100 && !isDownloaded;

  return (
    <MotiView
      from={{ opacity: 0, translateX: -12 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 300, delay: index * 55 }}
    >
      <TouchableOpacity
        onPress={isLocked ? undefined : onPress}
        activeOpacity={isLocked ? 1 : 0.85}
        className="bg-white rounded-2xl mb-2 overflow-hidden"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 2,
          opacity: isLocked ? 0.65 : 1,
        }}
      >
        <View className="flex-row items-center p-4">
          {/* Order / complete badge */}
          <View
            className="w-9 h-9 rounded-full items-center justify-center mr-3"
            style={{
              backgroundColor: isCompleted
                ? "#10B981" + "20"
                : isLocked
                  ? "#F3F4F6"
                  : "#EEF2FF",
            }}
          >
            {isLocked ? (
              <Lock size={15} color="#9CA3AF" />
            ) : isCompleted ? (
              <CheckCircle2 size={17} color="#10B981" />
            ) : (
              <Text
                style={{ fontSize: 12, fontWeight: "700", color: "#6366F1" }}
              >
                {lecture.order}
              </Text>
            )}
          </View>

          {/* Title + meta */}
          <View className="flex-1 mr-2">
            <Text
              className="text-gray-900 text-sm font-semibold leading-snug"
              numberOfLines={2}
            >
              {lecture.title}
            </Text>
            <View className="flex-row items-center gap-2 mt-1">
              <PlayCircle size={11} color="#9CA3AF" />
              <Text className="text-gray-400 text-xs">
                {lecture._count.contents}{" "}
                {lecture._count.contents === 1 ? "item" : "items"}
              </Text>
              {lecture.isFree && (
                <>
                  <Text className="text-gray-200">·</Text>
                  <View className="bg-emerald-50 px-1.5 py-0.5 rounded-full">
                    <Text
                      style={{
                        color: "#10B981",
                        fontSize: 9,
                        fontWeight: "700",
                      }}
                    >
                      FREE
                    </Text>
                  </View>
                </>
              )}
              {isLocked && (
                <>
                  <Text className="text-gray-200">·</Text>
                  <Text className="text-gray-400 text-xs">Paid only</Text>
                </>
              )}
            </View>
          </View>

          {/* Download button — only for unlocked lectures */}
          {!isLocked && (
            <TouchableOpacity
              onPress={onDownloadToggle}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="w-8 h-8 items-center justify-center rounded-full"
              style={{ backgroundColor: isDownloaded ? "#FEE2E2" : "#F3F4F6" }}
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color="#6366F1" />
              ) : isDownloaded ? (
                <Trash2 size={14} color="#EF4444" />
              ) : (
                <Download size={14} color="#6B7280" />
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Download progress bar */}
        {isDownloading && downloadProgress !== null && (
          <View className="px-4 pb-3">
            <View className="h-1 bg-gray-100 rounded-full overflow-hidden">
              <MotiView
                animate={{ width: `${downloadProgress}%` as any }}
                transition={{ type: "timing", duration: 180 }}
                style={{
                  height: "100%",
                  backgroundColor: "#6366F1",
                  borderRadius: 999,
                }}
              />
            </View>
            <Text className="text-indigo-400 text-xs mt-1 text-center">
              Downloading… {Math.round(downloadProgress)}%
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function TopicDetailScreen() {
  const { classId, topicId } = useLocalSearchParams<{
    classId: string;
    topicId: string;
  }>();
  const router = useRouter();

  const { data: topic, isLoading, isError, refetch } =
    useStudentTopicDetail(topicId ?? "");

  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [downloadProgress, setDownloadProgressState] = useState<
    Record<string, number | null>
  >({});

  const cancelRefs = useRef<Record<string, (() => void) | null>>({});

  useFocusEffect(
    useCallback(() => {
      setCompletedIds(getCompletedLectures());
      setDownloadedIds(getDownloadedLectures());
    }, []),
  );

  // Derive payment status from topic breadcrumb (topic always loads for
  // enrolled students — lecture access is gated server-side on /lectures/:id)
  // We read paymentStatus from the batch via topic.subject.batch but it's
  // not in TopicDetail. We use a heuristic: if the student can load the
  // topic at all they are enrolled; paid check is per-lecture on the API.
  // For UI lock icon we check lecture.isFree.
  // We need paymentStatus from the auth store / dashboard cache.
  // Import auth store to read paymentStatus from JWT payload.
  // For simplicity we read it from MMKV dashboard cache via student store.
  const { useStudentStore } =
    require("@/store/student.store") as typeof import("@/store/student.store");
  const dashboard = useStudentStore((s) => s.dashboard);
  // Find enrollment for this batch
  const enrollment = dashboard?.enrollments.find(
    (e) => e.batch.id === classId,
  );
  const isPaid = enrollment?.paymentStatus === "paid";

  const handleDownloadToggle = (lectureId: string) => {
    if (downloadedIds.has(lectureId)) {
      toggleDownload(lectureId);
      setDownloadedIds((prev) => {
        const next = new Set(prev);
        next.delete(lectureId);
        return next;
      });
      clearDownloadProgress(lectureId);
      return;
    }

    const inProgress =
      downloadProgress[lectureId] !== null &&
      downloadProgress[lectureId] !== undefined;
    if (inProgress) {
      cancelRefs.current[lectureId]?.();
      cancelRefs.current[lectureId] = null;
      clearDownloadProgress(lectureId);
      setDownloadProgressState((prev) => ({ ...prev, [lectureId]: null }));
      return;
    }

    // Start download
    setDownloadProgressState((prev) => ({ ...prev, [lectureId]: 0 }));

    const cancel = simulateDownload(
      lectureId,
      (p) => setDownloadProgressState((prev) => ({ ...prev, [lectureId]: p })),
      () => {
        toggleDownload(lectureId);
        setDownloadedIds((prev) => new Set([...prev, lectureId]));
        setDownloadProgressState((prev) => ({ ...prev, [lectureId]: null }));
        clearDownloadProgress(lectureId);
        cancelRefs.current[lectureId] = null;
      },
    );

    cancelRefs.current[lectureId] = cancel;
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#6366F1" />
        <Text className="text-gray-400 text-sm mt-3">Loading topic…</Text>
      </SafeAreaView>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError || !topic) {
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
            Could not load topic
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

  const completedCount = topic.lectures.filter((l) =>
    completedIds.has(l.id),
  ).length;
  const totalLectures = topic.lectures.length;
  const percent =
    totalLectures > 0
      ? Math.round((completedCount / totalLectures) * 100)
      : 0;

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

          {/* Breadcrumb */}
          <Text className="text-white/60 text-xs mb-1">
            {topic.subject.batch.name} · {topic.subject.name}
          </Text>

          <Text className="text-white text-2xl font-bold leading-snug mb-2">
            {topic.name}
          </Text>
          {topic.description ? (
            <Text className="text-white/70 text-sm mb-4">
              {topic.description}
            </Text>
          ) : null}

          {/* Progress bar */}
          {totalLectures > 0 && (
            <View className="mt-2">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="text-white/70 text-xs">Progress</Text>
                <Text className="text-white text-xs font-bold">{percent}%</Text>
              </View>
              <View className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <MotiView
                  from={{ width: "0%" }}
                  animate={{ width: `${percent}%` as any }}
                  transition={{ type: "timing", duration: 700, delay: 200 }}
                  style={{
                    height: "100%",
                    backgroundColor: "#fff",
                    borderRadius: 999,
                  }}
                />
              </View>
              <Text className="text-white/60 text-xs mt-1.5">
                {completedCount}/{totalLectures} completed
              </Text>
            </View>
          )}
        </MotiView>

        {/* ── Unpaid warning ────────────────────────────────────────────── */}
        {!isPaid && (
          <MotiView
            from={{ opacity: 0, translateY: -4 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 300 }}
            className="mx-5 mt-4"
          >
            <View className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex-row items-center gap-3">
              <Lock size={16} color="#F59E0B" />
              <Text className="text-amber-700 text-xs flex-1">
                Only free lectures are accessible. Upgrade to paid to unlock
                all content.
              </Text>
            </View>
          </MotiView>
        )}

        {/* ── Lectures list ─────────────────────────────────────────────── */}
        <View className="px-5 pt-5">
          <Text className="text-gray-900 text-base font-bold mb-3">
            Lectures ({totalLectures})
          </Text>

          {topic.lectures.length === 0 ? (
            <View className="items-center py-12">
              <PlayCircle size={40} color="#D1D5DB" />
              <Text className="text-gray-400 text-sm mt-3">
                No lectures in this topic yet
              </Text>
            </View>
          ) : (
            topic.lectures.map((lecture, i) => (
              <LectureRow
                key={lecture.id}
                lecture={lecture}
                isPaid={isPaid ?? false}
                isCompleted={completedIds.has(lecture.id)}
                isDownloaded={downloadedIds.has(lecture.id)}
                downloadProgress={downloadProgress[lecture.id] ?? null}
                index={i}
                onPress={() =>
                  router.push({
                    pathname:
                      "/(studentDashboard)/classes/[classId]/[topicId]/lecture/[lectureId]",
                    params: { classId, topicId, lectureId: lecture.id },
                  })
                }
                onDownloadToggle={() => handleDownloadToggle(lecture.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}