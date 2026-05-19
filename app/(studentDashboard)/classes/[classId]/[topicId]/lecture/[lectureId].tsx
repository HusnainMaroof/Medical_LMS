/**
 * app/(studentDashboard)/classes/[classId]/[topicId]/lecture/[lectureId].tsx
 *
 * Online lecture player screen.
 *
 * Data:  GET /api/student/lectures/:lectureId  (useStudentLectureDetail)
 * Auth:  requirePaidEnrollment already enforced by backend + frontend guard
 *        in [topicId]/index.tsx before navigation
 *
 * Features:
 *  - Shared <VideoPlayer> component (also used by downloads/[downloadId])
 *  - Auto-complete at 90% via VideoPlayer's onComplete callback
 *  - Real file download with expo-file-system to app-private sandbox
 *    (never visible in phone gallery or file managers)
 *  - Download progress bar per lecture
 *  - All content items rendered: video switcher, PDF, document, link
 *  - NativeWind v4 + Moti
 *
 * Breadcrumb:  {batch} › {subject} › {topic} › {lecture}
 */

import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Play,
  FileText,
  Link2,
  File,
  Download,
  Trash2,
  AlertCircle,
  RefreshCw,
} from "lucide-react-native";

import { useStudentLectureDetail } from "@/hooks/useStdQuery";
import type { LectureContent } from "@/type/student.type";
import {
  isLectureCompleted,
  toggleLectureCompleted,
  isLectureDownloaded,
  deleteLectureDownload,
  startLectureDownload,
  cancelLectureDownload,
  getDownloadProgress,
} from "@/utils/storage";
import { VideoPlayer } from "@/components/student/VideoPlayer";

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
// ContentRow — video switcher, PDF/doc/link opener
// ─────────────────────────────────────────────────────────────────────────────
interface ContentRowProps {
  item: LectureContent;
  index: number;
  isActive: boolean;
  onPress: () => void;
}

function ContentRow({ item, index, isActive, onPress }: ContentRowProps) {
  const iconMap = {
    video: Play,
    pdf: FileText,
    document: File,
    link: Link2,
  } as const;
  const colorMap = {
    video: IC.indigo,
    pdf: IC.red,
    document: IC.amber,
    link: "#06B6D4",
  } as const;

  const Icon = iconMap[item.type] ?? File;
  const color = colorMap[item.type] ?? IC.muted;
  const label =
    item.label ?? item.type.charAt(0).toUpperCase() + item.type.slice(1);

  return (
    <MotiView
      from={{ opacity: 0, translateX: -10 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 270, delay: index * 50 }}
      className="mb-2"
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={[
          {
            borderWidth: isActive ? 2 : 0,
            borderColor: isActive ? IC.indigo : "transparent",
          },
          Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
            },
          }),
        ]}
        className="bg-white rounded-2xl flex-row items-center p-3.5 elevation-sm"
      >
        {/* Icon badge */}
        <View
          style={{ backgroundColor: color + "18" }}
          className="w-9 h-9 rounded-xl items-center justify-center mr-3"
        >
          <Icon size={16} color={color} />
        </View>

        {/* Label */}
        <View className="flex-1">
          <Text
            className="text-gray-900 text-sm font-semibold"
            numberOfLines={2}
          >
            {label}
          </Text>
          <Text className="text-gray-400 text-xs mt-0.5 capitalize">
            {item.type}
          </Text>
        </View>

        {/* Active pill */}
        {isActive && (
          <View className="bg-indigo-500 rounded-full px-2 py-0.5">
            <Text className="text-white text-xs font-bold">Playing</Text>
          </View>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LectureScreen
// ─────────────────────────────────────────────────────────────────────────────
export default function lectureId() {
  const { classId, topicId, lectureId } = useLocalSearchParams<{
    classId: string;
    topicId: string;
    lectureId: string;
  }>();
  const router = useRouter();

  const {
    data: lecture,
    isLoading,
    isError,
    refetch,
  } = useStudentLectureDetail(lectureId ?? "");

  // ── Local state ───────────────────────────────────────────────────────────
  const [isCompleted, setIsCompleted] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState("");
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);

  // ── Sync MMKV state on focus ──────────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      if (!lectureId) return;
      setIsCompleted(isLectureCompleted(lectureId));
      setIsDownloaded(isLectureDownloaded(lectureId));
      // Restore in-progress download % (survived background)
      const saved = getDownloadProgress(lectureId);
      setDownloadProgress(saved > 0 ? saved : null);
    }, [lectureId]),
  );

  // ── Set first video URL once data loads ──────────────────────────────────
  useEffect(() => {
    if (!lecture) return;
    const firstVideo = lecture.contents.find((c) => c.type === "video");
    if (firstVideo && !activeVideoUrl) {
      setActiveVideoUrl(firstVideo.url);
    }
  }, [lecture]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleToggleComplete = useCallback(() => {
    if (!lectureId) return;
    setIsCompleted(toggleLectureCompleted(lectureId));
  }, [lectureId]);

  const handleContentPress = useCallback((item: LectureContent) => {
    if (item.type === "video") {
      setActiveVideoUrl(item.url);
    } else {
      Linking.openURL(item.url).catch(() => {});
    }
  }, []);

  const handleDownloadToggle = useCallback(async () => {
    if (!lectureId || !lecture) return;

    // ── Delete ──────────────────────────────────────────────────────────────
    if (isDownloaded) {
      await deleteLectureDownload(lectureId);
      setIsDownloaded(false);
      setDownloadProgress(null);
      return;
    }

    // ── Cancel in-progress ──────────────────────────────────────────────────
    if (downloadProgress !== null) {
      await cancelLectureDownload(lectureId);
      setDownloadProgress(null);
      return;
    }

    // ── Start download ───────────────────────────────────────────────────────
    // We need a real video URL. Use the active video URL if it's remote.
    const videoUrl = activeVideoUrl;
    if (!videoUrl || videoUrl.startsWith("file://")) {
      // Already local or no video — nothing to download
      return;
    }

    setDownloadProgress(0);

    await startLectureDownload({
      lectureId,
      videoUrl,
      meta: {
        lectureId,
        title: lecture.title,
        topicName: lecture.topic.name,
        subjectName: lecture.topic.subject.name,
        batchName: lecture.topic.subject.batch.name,
      },
      onProgress: (percent) => setDownloadProgress(percent),
      onDone: (_filePath) => {
        setIsDownloaded(true);
        setDownloadProgress(null);
      },
      onError: (_err) => {
        setDownloadProgress(null);
      },
    });
  }, [lectureId, lecture, isDownloaded, downloadProgress, activeVideoUrl]);

  // ─────────────────────────────────────────────────────────────────────────
  // Loading
  // ─────────────────────────────────────────────────────────────────────────
  if (isLoading && !lecture) {
    return (
      <View className="flex-1 bg-gray-950 items-center justify-center">
        <ActivityIndicator size="large" color={IC.indigo} />
        <Text className="text-gray-400 text-sm mt-3">Loading lecture…</Text>
      </View>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Error
  // ─────────────────────────────────────────────────────────────────────────
  if (isError || !lecture) {
    return (
      <SafeAreaView className="flex-1 bg-gray-950 items-center justify-center px-8">
        <AlertCircle size={40} color={IC.red} />
        <Text className="text-white text-base font-semibold mt-3 text-center">
          Could not load lecture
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

  const videoContents = lecture.contents.filter((c) => c.type === "video");
  const isDownloading =
    downloadProgress !== null && downloadProgress < 100 && !isDownloaded;

  return (
    <View className="flex-1 bg-gray-950">
      {/* ── Video player (top, full-width 16:9) ─────────────────────────── */}
      <VideoPlayer
        source={activeVideoUrl}
        progressKey={lectureId ?? ""}
        onComplete={() => {
          if (lectureId && !isCompleted) {
            toggleLectureCompleted(lectureId);
            setIsCompleted(true);
          }
        }}
      />

      {/* ── Info panel ───────────────────────────────────────────────────── */}
      <ScrollView
        className="flex-1 bg-gray-50"
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back row */}
        <View className="flex-row items-center px-4 pt-4 mb-3">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-gray-200 items-center justify-center mr-3"
          >
            <ArrowLeft size={18} color="#374151" />
          </TouchableOpacity>
          <Text
            className="text-gray-400 text-xs flex-1 leading-4"
            numberOfLines={2}
          >
            {lecture.topic.subject.batch.name}
            {" › "}
            {lecture.topic.subject.name}
            {" › "}
            {lecture.topic.name}
          </Text>
        </View>

        {/* Title + complete toggle */}
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
          className="px-4"
        >
          <View className="flex-row items-start justify-between mb-2">
            <Text className="text-gray-900 text-xl font-bold flex-1 mr-3 leading-7">
              {lecture.title}
            </Text>
            <TouchableOpacity
              onPress={handleToggleComplete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="mt-1"
            >
              {isCompleted ? (
                <CheckCircle2 size={26} color={IC.green} />
              ) : (
                <Circle size={26} color="#D1D5DB" />
              )}
            </TouchableOpacity>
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

          {lecture.description ? (
            <Text className="text-gray-500 text-sm leading-5 mb-4">
              {lecture.description}
            </Text>
          ) : null}

          {/* ── Download button ─────────────────────────────────────────── */}
          <TouchableOpacity
            onPress={handleDownloadToggle}
            style={[
              {
                backgroundColor: isDownloaded
                  ? "#FEE2E2"
                  : isDownloading
                    ? "#EEF2FF"
                    : "#F3F4F6",
              },
              Platform.select({
                ios: {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.06,
                  shadowRadius: 3,
                },
              }),
            ]}
            className="flex-row items-center justify-center gap-2 rounded-xl py-3 mb-4 elevation-xs"
          >
            {isDownloading ? (
              <>
                <ActivityIndicator size="small" color={IC.indigo} />
                <Text
                  style={{ color: IC.indigo }}
                  className="text-sm font-semibold"
                >
                  {Math.round(downloadProgress ?? 0)}% — tap to cancel
                </Text>
              </>
            ) : isDownloaded ? (
              <>
                <Trash2 size={16} color={IC.red} />
                <Text className="text-red-500 text-sm font-semibold">
                  Remove download
                </Text>
              </>
            ) : (
              <>
                <Download size={16} color="#6B7280" />
                <Text className="text-gray-600 text-sm font-semibold">
                  Download for offline
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Download progress bar */}
          {isDownloading && downloadProgress !== null && (
            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-4"
            >
              <View className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <MotiView
                  animate={{ width: `${downloadProgress}%` as any }}
                  transition={{ type: "timing", duration: 200 }}
                  style={{
                    height: "100%",
                    backgroundColor: IC.indigo,
                    borderRadius: 999,
                  }}
                />
              </View>
            </MotiView>
          )}
        </MotiView>

        {/* ── Content list ─────────────────────────────────────────────────── */}
        <View className="px-4 pt-2">
          <Text className="text-gray-900 text-sm font-bold mb-3">
            Content ({lecture.contents.length})
          </Text>

          {lecture.contents.length === 0 ? (
            <Text className="text-gray-400 text-sm">No content items.</Text>
          ) : (
            lecture.contents.map((item, i) => (
              <ContentRow
                key={item.id}
                item={item}
                index={i}
                isActive={item.type === "video" && item.url === activeVideoUrl}
                onPress={() => handleContentPress(item)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}