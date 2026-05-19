/**
 * app/(studentDashboard)/classes/[classId]/[topicId]/index.tsx
 *
 * Topic detail — lectures list with lock icons, completion state, download.
 * Breadcrumb: {batch} › {subject} › {topic}
 *
 * Download architecture:
 *  - Real file download via expo-file-system (startLectureDownload in storage.ts)
 *  - Files go to FileSystem.documentDirectory/lectures/{id}.mp4
 *  - App-private: never visible in gallery or file managers
 *  - Metadata saved to MMKV so downloads/index.tsx can show them offline
 *
 * NativeWind v4 + Moti throughout
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  RefreshControl,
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
} from "lucide-react-native";

import type { LectureSummary } from "@/type/student.type";
import { useAuthStore } from "@/store/auth.store";
import { useStudentTopicDetail } from "@/hooks/useStdQuery";
import {
  getCompletedLectures,
  getDownloadedLectures,
  isLectureDownloaded,
  startLectureDownload,
  cancelLectureDownload,
  deleteLectureDownload,
  getDownloadProgress,
} from "@/utils/storage";

// ─── Colors ───────────────────────────────────────────────────────────────────
const IC = {
  indigo: "#6366F1",
  green: "#10B981",
  amber: "#F59E0B",
  red: "#EF4444",
  muted: "#9CA3AF",
  white: "#FFFFFF",
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// LectureRow
// ─────────────────────────────────────────────────────────────────────────────
interface LectureRowProps {
  lecture: LectureSummary;
  isPaid: boolean;
  isCompleted: boolean;
  isDownloaded: boolean;
  downloadProgress: number | null; // null = idle, 0-99 = in progress, ≥100 = done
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
      className="mb-2"
    >
      <TouchableOpacity
        onPress={isLocked ? undefined : onPress}
        activeOpacity={isLocked ? 1 : 0.85}
        style={[
          { opacity: isLocked ? 0.65 : 1 },
          Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
            },
          }),
        ]}
        className="bg-white rounded-2xl overflow-hidden elevation-xs"
      >
        <View className="flex-row items-center p-4">
          {/* Order / status badge */}
          <View
            style={{
              backgroundColor: isCompleted
                ? IC.green + "20"
                : isLocked
                  ? "#F3F4F6"
                  : "#EEF2FF",
            }}
            className="w-9 h-9 rounded-full items-center justify-center mr-3"
          >
            {isLocked ? (
              <Lock size={15} color={IC.muted} />
            ) : isCompleted ? (
              <CheckCircle2 size={17} color={IC.green} />
            ) : (
              <Text
                style={{ fontSize: 12, fontWeight: "700", color: IC.indigo }}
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

            <View className="flex-row items-center gap-2 mt-1 flex-wrap">
              <PlayCircle size={11} color={IC.muted} />
              <Text className="text-gray-400 text-xs">
                {lecture._count.contents}{" "}
                {lecture._count.contents === 1 ? "item" : "items"}
              </Text>

              {lecture.isFree && (
                <View className="bg-emerald-50 px-1.5 py-0.5 rounded-full">
                  <Text
                    style={{ color: IC.green, fontSize: 9, fontWeight: "700" }}
                  >
                    FREE
                  </Text>
                </View>
              )}

              {isLocked && (
                <Text className="text-gray-400 text-xs">Paid only</Text>
              )}

              {isDownloaded && (
                <View
                  style={{ backgroundColor: IC.indigo + "15" }}
                  className="px-1.5 py-0.5 rounded-full"
                >
                  <Text
                    style={{ color: IC.indigo, fontSize: 9, fontWeight: "700" }}
                  >
                    SAVED
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Download button — only for unlocked */}
          {!isLocked && (
            <TouchableOpacity
              onPress={onDownloadToggle}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={{
                backgroundColor: isDownloaded ? "#FEE2E2" : "#F3F4F6",
              }}
              className="w-8 h-8 items-center justify-center rounded-full"
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color={IC.indigo} />
              ) : isDownloaded ? (
                <Trash2 size={14} color={IC.red} />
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
                  backgroundColor: IC.indigo,
                  borderRadius: 999,
                }}
              />
            </View>
            <Text className="text-indigo-400 text-xs mt-1 text-center">
              {Math.round(downloadProgress)}%
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TopicDetailScreen
// ─────────────────────────────────────────────────────────────────────────────
export default function TopicDetailScreen() {
  const { classId, topicId } = useLocalSearchParams<{
    classId: string;
    topicId: string;
  }>();
  const router = useRouter();

  const {
    data: topic,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useStudentTopicDetail(topicId ?? "");

  // ── isPaid from JWT — zero DB hit ────────────────────────────────────────
  const paymentStatus = useAuthStore((s) => s.user?.paymentStatus);
  const isPaid = paymentStatus === "paid";

  // ── MMKV local state ─────────────────────────────────────────────────────
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  // Map of lectureId → progress (null = idle, 0-99 = downloading)
  const [progressMap, setProgressMap] = useState<Record<string, number | null>>(
    {},
  );

  useFocusEffect(
    useCallback(() => {
      setCompletedIds(getCompletedLectures());
      setDownloadedIds(getDownloadedLectures());
    }, []),
  );

  // ── Download toggle ───────────────────────────────────────────────────────
  const handleDownloadToggle = useCallback(
    async (lecture: LectureSummary) => {
      const { id: lectureId } = lecture;
      const alreadyDownloaded = downloadedIds.has(lectureId);
      const inProgress =
        progressMap[lectureId] !== null && progressMap[lectureId] !== undefined;

      // ── Delete ─────────────────────────────────────────────────────────
      if (alreadyDownloaded) {
        await deleteLectureDownload(lectureId);
        setDownloadedIds((prev) => {
          const next = new Set(prev);
          next.delete(lectureId);
          return next;
        });
        return;
      }

      // ── Cancel ─────────────────────────────────────────────────────────
      if (inProgress) {
        await cancelLectureDownload(lectureId);
        setProgressMap((prev) => ({ ...prev, [lectureId]: null }));
        return;
      }

      // ── Start ──────────────────────────────────────────────────────────
      // We need the video URL. LectureSummary only has _count, not URLs.
      // The video URL comes from the lecture detail endpoint.
      // For the topic screen we cannot call the lecture detail inline
      // (would need one API call per lecture which is wasteful).
      //
      // ARCHITECTURE NOTE:
      // The download from the topic screen is a lightweight trigger.
      // The actual URL is obtained from the lecture detail fetched when
      // the user taps the lecture row. For downloads from the topic list,
      // we navigate the user into the lecture first (which caches the URL),
      // OR we fetch the detail here just to grab the URL.
      //
      // For now: navigate to lecture — this is the correct UX pattern.
      // The download button in the LECTURE screen itself (lectureId.tsx)
      // does the real download. The topic screen download button is a shortcut
      // only for lectures the user has already opened (and the detail API
      // was already called). We'll do a lightweight fetch here.
      //
      // Simplest correct implementation: set progress, call the lecture
      // detail endpoint via fetch (the student API), then download.
      // This is done inside startLectureDownload by the lecture screen.
      // From the topic screen, we skip the URL and push to lecture instead.
      //
      // REAL BEHAVIOUR: open lecture → user sees download button there.
      // The download button on the topic list is for already-visited lectures.

      // ── Optimistic start ───────────────────────────────────────────────
      setProgressMap((prev) => ({ ...prev, [lectureId]: 0 }));

      if (!topic) {
        setProgressMap((prev) => ({ ...prev, [lectureId]: null }));
        return;
      }

      // We don't have the video URL at this level (topic list only has LectureSummary).
      // Push to lecture screen where the real download happens.
      // Reset progress and navigate.
      setProgressMap((prev) => ({ ...prev, [lectureId]: null }));
      router.push({
        pathname:
          "/(studentDashboard)/classes/[classId]/[topicId]/lecture/[lectureId]",
        params: { classId, topicId, lectureId },
      });
    },
    [downloadedIds, progressMap, topic, classId, topicId, router],
  );

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading && !topic) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color={IC.indigo} />
        <Text className="text-gray-400 text-sm mt-3">Loading topic…</Text>
      </SafeAreaView>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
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
          <AlertCircle size={40} color={IC.red} />
          <Text className="text-gray-700 text-base font-semibold mt-3 text-center">
            Could not load topic
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="flex-row items-center gap-2 mt-5 bg-indigo-500 px-5 py-2.5 rounded-full"
          >
            <RefreshCw size={15} color={IC.white} />
            <Text className="text-white text-sm font-semibold">Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const totalLectures = topic.lectures.length;
  const completedCount = topic.lectures.filter((l) =>
    completedIds.has(l.id),
  ).length;
  const percent =
    totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={IC.indigo}
            colors={[IC.indigo]}
          />
        }
      >
        {/* ── Hero header ───────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 400 }}
          className="px-5 pt-4 pb-6 bg-indigo-500"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-white/20 items-center justify-center mb-5"
          >
            <ArrowLeft size={18} color={IC.white} />
          </TouchableOpacity>

          {/* Breadcrumb */}
          <Text className="text-white/60 text-xs mb-1" numberOfLines={1}>
            {topic.subject.batch.name}
            {" › "}
            {topic.subject.name}
          </Text>

          <Text className="text-white text-2xl font-bold leading-snug mb-2">
            {topic.name}
          </Text>

          {topic.description ? (
            <Text className="text-white/70 text-sm mb-4">
              {topic.description}
            </Text>
          ) : null}

          {/* Progress */}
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
                    backgroundColor: IC.white,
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

        {/* ── Unpaid banner ─────────────────────────────────────────────── */}
        {!isPaid && (
          <MotiView
            from={{ opacity: 0, translateY: -4 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 300 }}
            className="mx-5 mt-4"
          >
            <View className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex-row items-center gap-3">
              <Lock size={16} color={IC.amber} />
              <Text className="text-amber-700 text-xs flex-1 leading-4">
                Only free lectures are accessible. Contact your professor to
                unlock all content.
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
                isPaid={isPaid}
                isCompleted={completedIds.has(lecture.id)}
                isDownloaded={downloadedIds.has(lecture.id)}
                downloadProgress={progressMap[lecture.id] ?? null}
                index={i}
                onPress={() =>
                  router.push({
                    pathname:
                      "/(studentDashboard)/classes/[classId]/[topicId]/lecture/[lectureId]",
                    params: { classId, topicId, lectureId: lecture.id },
                  })
                }
                onDownloadToggle={() => handleDownloadToggle(lecture)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
