/**
 * app/(studentDashboard)/downloads/index.tsx
 *
 * FIXED:
 *   - Zero mock data imports
 *   - Downloaded IDs come from MMKV (getDownloadedLectures)
 *   - Lecture metadata comes from student store MMKV cache (getLectureDetail)
 *     which was saved when the student visited each lecture screen
 *   - Storage bar shows count-based usage (no fake MB — we don't track file size)
 *   - Navigation → correct new path [classId]/[topicId]/lecture/[lectureId]
 *   - DownloadRow rebuilt inline with real LectureDetail shape
 *   - Delete clears MMKV download flag
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { MotiView } from "moti";
import {
  Download,
  HardDrive,
  Inbox,
  PlayCircle,
  Trash2,
  BookOpen,
  ChevronRight,
} from "lucide-react-native";

import { getDownloadedLectures, removeDownload } from "@/utils/storage";
import { useStudentStore } from "@/store/student.store";
import type { LectureDetail } from "@/type/student.type";

// ─── Accent palette ───────────────────────────────────────────────────────────
const ACCENTS = [
  "#6366F1", "#10B981", "#F59E0B", "#EF4444",
  "#8B5CF6", "#06B6D4", "#F97316", "#EC4899",
];
const accentFor = (i: number) => ACCENTS[i % ACCENTS.length];

// ─── DownloadRow ──────────────────────────────────────────────────────────────
interface DownloadRowProps {
  lecture: LectureDetail;
  accent: string;
  index: number;
  onPlay: () => void;
  onDelete: () => void;
}

function DownloadRow({
  lecture,
  accent,
  index,
  onPlay,
  onDelete,
}: DownloadRowProps) {
  const videoCount = lecture.contents.filter((c) => c.type === "video").length;
  const totalItems = lecture.contents.length;

  return (
    <MotiView
      from={{ opacity: 0, translateX: -12 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 300, delay: index * 55 }}
    >
      <View
        style={{
          backgroundColor: "#fff",
          borderRadius: 16,
          marginBottom: 10,
          flexDirection: "row",
          alignItems: "center",
          padding: 14,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        {/* Play button */}
        <TouchableOpacity
          onPress={onPlay}
          activeOpacity={0.85}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: accent + "18",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <PlayCircle size={22} color={accent} />
        </TouchableOpacity>

        {/* Info */}
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text
            style={{
              color: "#111827",
              fontSize: 13,
              fontWeight: "600",
              lineHeight: 18,
            }}
            numberOfLines={2}
          >
            {lecture.title}
          </Text>

          {/* Breadcrumb */}
          <Text
            style={{ color: "#9CA3AF", fontSize: 11, marginTop: 2 }}
            numberOfLines={1}
          >
            {lecture.topic.subject.batch.name} · {lecture.topic.name}
          </Text>

          {/* Content count */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              marginTop: 4,
            }}
          >
            <Download size={11} color={accent} />
            <Text style={{ color: accent, fontSize: 11, fontWeight: "600" }}>
              {totalItems} {totalItems === 1 ? "item" : "items"} downloaded
            </Text>
            {videoCount > 0 && (
              <Text style={{ color: "#D1D5DB", fontSize: 11 }}>
                · {videoCount} video{videoCount > 1 ? "s" : ""}
              </Text>
            )}
          </View>
        </View>

        {/* Delete */}
        <TouchableOpacity
          onPress={onDelete}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            backgroundColor: "#FEF2F2",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Trash2 size={15} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </MotiView>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function DownloadsScreen() {
  const router = useRouter();
  const getLectureDetail = useStudentStore((s) => s.getLectureDetail);

  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      setDownloadedIds(getDownloadedLectures());
    }, []),
  );

  // Resolve lecture details from MMKV student store cache.
  // Lectures are cached when the student visits the lecture screen.
  // If a lecture was never visited its detail won't be in cache — we skip it.
  const downloadedLectures: LectureDetail[] = Array.from(downloadedIds)
    .map((id) => getLectureDetail(id))
    .filter((l): l is LectureDetail => l !== null);

  const handleDelete = (lecture: LectureDetail) => {
    Alert.alert(
      "Remove Download",
      `Remove "${lecture.title}" from downloads?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            removeDownload(lecture.id);
            setDownloadedIds((prev) => {
              const next = new Set(prev);
              next.delete(lecture.id);
              return next;
            });
          },
        },
      ],
    );
  };

  const handlePlay = (lecture: LectureDetail) => {
    // Navigate to the lecture player screen.
    // We have batchId (classId) and topicId from the cached LectureDetail.
    router.push({
      pathname:
        "/(studentDashboard)/classes/[classId]/[topicId]/lecture/[lectureId]",
      params: {
        classId:   lecture.topic.subject.batch.id,
        topicId:   lecture.topic.id,
        lectureId: lecture.id,
      },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <MotiView
        from={{ opacity: 0, translateY: -8 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 350 }}
        style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}
      >
        <Text style={{ color: "#111827", fontSize: 24, fontWeight: "800" }}>
          Downloads
        </Text>
        <Text style={{ color: "#9CA3AF", fontSize: 13, marginTop: 2 }}>
          {downloadedLectures.length === 0
            ? "No lectures saved offline"
            : `${downloadedLectures.length} lecture${downloadedLectures.length !== 1 ? "s" : ""} saved offline`}
        </Text>
      </MotiView>

      {/* ── Storage indicator ────────────────────────────────────────────────── */}
      {downloadedLectures.length > 0 && (
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 380, delay: 60 }}
          style={{
            marginHorizontal: 20,
            marginBottom: 16,
            backgroundColor: "#fff",
            borderRadius: 16,
            padding: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <HardDrive size={16} color="#6366F1" />
            <Text
              style={{
                color: "#111827",
                fontSize: 13,
                fontWeight: "700",
                marginLeft: 8,
                flex: 1,
              }}
            >
              Offline Storage
            </Text>
            <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
              {downloadedLectures.length} lecture
              {downloadedLectures.length !== 1 ? "s" : ""}
            </Text>
          </View>

          {/* Count-based bar — 20 lectures = "full" */}
          <View
            style={{
              height: 8,
              backgroundColor: "#F3F4F6",
              borderRadius: 99,
              overflow: "hidden",
            }}
          >
            <MotiView
              animate={{
                width: `${Math.min((downloadedLectures.length / 20) * 100, 100)}%` as any,
              }}
              transition={{ type: "timing", duration: 600 }}
              style={{
                height: "100%",
                backgroundColor:
                  downloadedLectures.length > 16 ? "#EF4444" : "#6366F1",
                borderRadius: 99,
              }}
            />
          </View>

          <Text
            style={{ color: "#9CA3AF", fontSize: 11, marginTop: 6 }}
          >
            {20 - downloadedLectures.length > 0
              ? `${20 - downloadedLectures.length} more lecture${20 - downloadedLectures.length !== 1 ? "s" : ""} can be saved`
              : "Storage limit reached"}
          </Text>
        </MotiView>
      )}

      {/* ── Empty state ──────────────────────────────────────────────────────── */}
      {downloadedLectures.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 80,
          }}
        >
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 16 }}
            style={{ alignItems: "center" }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                backgroundColor: "#EEF2FF",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Inbox size={36} color="#6366F1" />
            </View>
            <Text
              style={{
                color: "#374151",
                fontSize: 16,
                fontWeight: "700",
                marginBottom: 6,
              }}
            >
              No downloads yet
            </Text>
            <Text
              style={{
                color: "#9CA3AF",
                fontSize: 13,
                textAlign: "center",
                paddingHorizontal: 40,
                lineHeight: 20,
              }}
            >
              Tap the download icon on any lecture to save it for offline
              viewing.
            </Text>
          </MotiView>
        </View>
      ) : (
        /* ── List ──────────────────────────────────────────────────────────── */
        <FlashList
          data={downloadedLectures}
          estimatedItemSize={88}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
          renderItem={({ item, index }) => (
            <DownloadRow
              lecture={item}
              accent={accentFor(index)}
              index={index}
              onPlay={() => handlePlay(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}