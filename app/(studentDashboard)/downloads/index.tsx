/**
 * app/(studentDashboard)/downloads/index.tsx
 *
 * Downloads screen — lists lectures saved to device.
 * Reads metadata from MMKV (no API call needed).
 * Works fully offline.
 *
 * Tapping a card → downloads/[downloadId] (offline player)
 *
 * NativeWind v4 + Moti
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { MotiView, AnimatePresence } from "moti";
import {
  Download,
  Play,
  Trash2,
  BookOpen,
  ChevronRight,
} from "lucide-react-native";

import {
  getDownloadedLecturesMeta,
  deleteLectureDownload,
  type DownloadedLectureMeta,
} from "@/utils/storage";

// ─── Colors ───────────────────────────────────────────────────────────────────
const IC = {
  indigo: "#6366F1",
  green: "#10B981",
  red: "#EF4444",
  muted: "#9CA3AF",
  white: "#FFFFFF",
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// DownloadCard
// ─────────────────────────────────────────────────────────────────────────────
interface DownloadCardProps {
  meta: DownloadedLectureMeta;
  index: number;
  onPlay: () => void;
  onDelete: () => void;
}

function DownloadCard({ meta, index, onPlay, onDelete }: DownloadCardProps) {
  const date = new Date(meta.downloadedAt);
  const dateStr = date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      exit={{ opacity: 0, translateY: -8, scale: 0.97 }}
      transition={{ type: "timing", duration: 280, delay: index * 60 }}
      className="mb-3"
    >
      <TouchableOpacity
        onPress={onPlay}
        activeOpacity={0.85}
        style={Platform.select({
          ios: {
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 6,
          },
        })}
        className="bg-white rounded-2xl overflow-hidden elevation-sm"
      >
        {/* Top row: play icon + title + delete */}
        <View className="flex-row items-center p-4 gap-3">
          {/* Play badge */}
          <View
            style={{ backgroundColor: IC.indigo + "15" }}
            className="w-11 h-11 rounded-xl items-center justify-center"
          >
            <Play size={20} color={IC.indigo} />
          </View>

          {/* Info */}
          <View className="flex-1">
            <Text
              className="text-gray-900 text-sm font-semibold leading-snug"
              numberOfLines={2}
            >
              {meta.title}
            </Text>
            <Text className="text-gray-400 text-xs mt-1" numberOfLines={1}>
              {meta.batchName} › {meta.subjectName}
            </Text>
          </View>

          {/* Delete */}
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="w-9 h-9 rounded-full bg-red-50 items-center justify-center"
          >
            <Trash2 size={15} color={IC.red} />
          </TouchableOpacity>
        </View>

        {/* Bottom row: topic + date + chevron */}
        <View className="flex-row items-center justify-between px-4 pb-3 border-t border-gray-50">
          <View className="flex-row items-center gap-1.5 flex-1">
            <BookOpen size={11} color={IC.muted} />
            <Text className="text-gray-400 text-xs" numberOfLines={1}>
              {meta.topicName}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Text className="text-gray-300 text-xs">{dateStr}</Text>
            <ChevronRight size={12} color="#D1D5DB" />
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DownloadsScreen
// ─────────────────────────────────────────────────────────────────────────────
export default function DownloadsScreen() {
  const router = useRouter();
  const [downloads, setDownloads] = useState<DownloadedLectureMeta[]>([]);

  // Re-read MMKV on every focus (user may have deleted or added a download)
  useFocusEffect(
    useCallback(() => {
      setDownloads(getDownloadedLecturesMeta());
    }, []),
  );

  const handleDelete = useCallback(async (lectureId: string) => {
    await deleteLectureDownload(lectureId);
    // Optimistic UI update — remove from list immediately
    setDownloads((prev) => prev.filter((d) => d.lectureId !== lectureId));
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50 ">
      <ScrollView
        className="flex-1 pb-20"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -6 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
          className="px-5 pt-10 pb-4"
        >
          <View className="flex-row items-center gap-3 mb-1">
            <View
              style={{ backgroundColor: IC.indigo + "15" }}
              className="w-10 h-10 rounded-xl items-center justify-center"
            >
              <Download size={20} color={IC.indigo} />
            </View>
            <Text className="text-gray-900 text-2xl font-bold">Downloads</Text>
          </View>
          <Text className="text-gray-400 text-sm ml-13">
            {downloads.length === 0
              ? "No saved lectures yet"
              : `${downloads.length} lecture${downloads.length === 1 ? "" : "s"} saved offline`}
          </Text>
        </MotiView>

        {/* ── Empty state ─────────────────────────────────────────────────── */}
        {downloads.length === 0 && (
          <MotiView
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "timing", duration: 400, delay: 100 }}
            className="items-center justify-center px-10 pt-20"
          >
            <View
              style={{ backgroundColor: IC.indigo + "12" }}
              className="w-20 h-20 rounded-3xl items-center justify-center mb-5"
            >
              <Download size={36} color={IC.indigo} />
            </View>
            <Text className="text-gray-700 text-lg font-bold text-center mb-2">
              No downloads yet
            </Text>
            <Text className="text-gray-400 text-sm text-center leading-5">
              Tap the download icon on any lecture to save it for offline
              viewing.
            </Text>
          </MotiView>
        )}

        {/* ── Download list ─────────────────────────────────────────────── */}
        {downloads.length > 0 && (
          <View className="px-5">
            <AnimatePresence>
              {downloads.map((meta, i) => (
                <DownloadCard
                  key={meta.lectureId}
                  meta={meta}
                  index={i}
                  onPlay={() =>
                    router.push({
                      pathname: "/(studentDashboard)/downloads/[downloadId]",
                      params: { downloadId: meta.lectureId },
                    })
                  }
                  onDelete={() => handleDelete(meta.lectureId)}
                />
              ))}
            </AnimatePresence>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
