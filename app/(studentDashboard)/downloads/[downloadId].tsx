/**
 * app/(studentDashboard)/downloads/[downloadId].tsx
 *
 * Offline lecture player.
 * Reads file path from MMKV metadata (set at download time).
 * Uses the shared <VideoPlayer> component with a local file:// URI.
 *
 * The local file lives in:
 *   FileSystem.documentDirectory + "lectures/" + lectureId + ".mp4"
 * This is app-private — never visible in gallery or file manager.
 *
 * NativeWind v4 + Moti
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  BookOpen,
  Download,
} from "lucide-react-native";

import {
  getDownloadMetaById,
  isLectureCompleted,
  toggleLectureCompleted,
  type DownloadedLectureMeta,
} from "@/utils/storage";
import { VideoPlayer } from "@/components/student/VideoPlayer";

// ─── Colors ───────────────────────────────────────────────────────────────────
const IC = {
  indigo: "#6366F1",
  green: "#10B981",
  white: "#FFFFFF",
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// OfflinePlayerScreen
// ─────────────────────────────────────────────────────────────────────────────
export default function OfflinePlayerScreen() {
  const { downloadId } = useLocalSearchParams<{ downloadId: string }>();
  const router = useRouter();

  const [meta, setMeta] = useState<DownloadedLectureMeta | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  // Re-read from MMKV on focus
  useFocusEffect(
    useCallback(() => {
      if (!downloadId) return;
      const m = getDownloadMetaById(downloadId);
      setMeta(m);
      setIsCompleted(isLectureCompleted(downloadId));
    }, [downloadId]),
  );

  const handleToggleComplete = useCallback(() => {
    if (!downloadId) return;
    setIsCompleted(toggleLectureCompleted(downloadId));
  }, [downloadId]);

  // ── Not found ─────────────────────────────────────────────────────────────
  // This happens if metadata was cleared without deleting the download entry.
  // Shouldn't happen with the new storage.ts, but guard anyway.
  if (!meta && downloadId) {
    return (
      <View className="flex-1 bg-gray-950 items-center justify-center px-8">
        <Download size={40} color="#374151" />
        <Text className="text-gray-400 text-sm text-center mt-4 leading-5">
          Lecture metadata not found.{"\n"}Try re-downloading the lecture.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-5 bg-indigo-500 px-5 py-2.5 rounded-full"
        >
          <Text className="text-white font-semibold">Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Loading meta (first render before useFocusEffect fires) ───────────────
  if (!meta) return null;

  return (
    <View className="flex-1 bg-gray-950">
      {/* ── Video (local file URI from MMKV) ─────────────────────────────── */}
      <VideoPlayer
        source={meta.filePath}
        progressKey={meta.lectureId}
        onComplete={() => {
          if (!isCompleted) {
            toggleLectureCompleted(meta.lectureId);
            setIsCompleted(true);
          }
        }}
      />

      {/* ── Info panel ───────────────────────────────────────────────────── */}
      <ScrollView
        className="flex-1 bg-gray-50"
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back + breadcrumb */}
        <View className="flex-row items-center px-4 pt-4 mb-3">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-gray-200 items-center justify-center mr-3"
          >
            <ArrowLeft size={18} color="#374151" />
          </Pressable>
          <Text
            className="text-gray-400 text-xs flex-1 leading-4"
            numberOfLines={2}
          >
            {meta.batchName}
            {" › "}
            {meta.subjectName}
            {" › "}
            {meta.topicName}
          </Text>
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
          className="px-4"
        >
          {/* Title + complete toggle */}
          <View className="flex-row items-start justify-between mb-3">
            <Text className="text-gray-900 text-xl font-bold flex-1 mr-3 leading-7">
              {meta.title}
            </Text>
            <Pressable
              onPress={handleToggleComplete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="mt-1"
            >
              {isCompleted ? (
                <CheckCircle2 size={26} color={IC.green} />
              ) : (
                <Circle size={26} color="#D1D5DB" />
              )}
            </Pressable>
          </View>

          {/* Offline badge */}
          <View
            style={{ backgroundColor: IC.indigo + "15", alignSelf: "flex-start" }}
            className="rounded-full px-3 py-1 mb-3"
          >
            <Text
              style={{ color: IC.indigo }}
              className="text-xs font-bold"
            >
              Offline
            </Text>
          </View>

          {/* Completed banner */}
          {isCompleted && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 14 }}
              className="flex-row items-center gap-2 bg-emerald-50 rounded-xl px-4 py-2.5 mb-3"
            >
              <CheckCircle2 size={15} color={IC.green} />
              <Text className="text-emerald-600 text-sm font-semibold">
                Marked as complete
              </Text>
            </MotiView>
          )}

          {/* Meta info card */}
          <View className="bg-white rounded-2xl p-4 gap-3">
            <InfoRow label="Topic" value={meta.topicName} />
            <InfoRow label="Subject" value={meta.subjectName} />
            <InfoRow label="Batch" value={meta.batchName} />
            <InfoRow
              label="Saved on"
              value={new Date(meta.downloadedAt).toLocaleDateString(undefined, {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            />
          </View>
        </MotiView>
      </ScrollView>
    </View>
  );
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-2">
        <BookOpen size={13} color="#9CA3AF" />
        <Text className="text-gray-400 text-xs">{label}</Text>
      </View>
      <Text className="text-gray-700 text-xs font-semibold flex-1 text-right ml-4" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}