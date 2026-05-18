/**
 * app/(studentDashboard)/downloads/[downloadId].tsx
 * Offline lecture player — reads from MMKV student store cache.
 *
 * FIXED:
 *   - Zero mock data imports
 *   - Lecture metadata from student store getLectureDetail(id)
 *   - First video content item used as player source
 *   - All content items rendered (video/pdf/document/link)
 *   - MMKV: saves watch position, marks complete at 90%
 *   - expo-video SDK 54 API (useVideoPlayer, VideoView)
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { MotiView } from "moti";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Play,
  FileText,
  Link2,
  File,
  ChevronRight,
} from "lucide-react-native";

import {
  isLectureCompleted,
  toggleLectureCompleted,
  saveVideoProgress,
  getVideoProgress,
} from "@/utils/storage";
import { useStudentStore } from "@/store/student.store";
import type { LectureContent } from "@/type/student.type";

const { width: SCREEN_W } = Dimensions.get("window");

// ─── Content row ──────────────────────────────────────────────────────────────
interface ContentRowProps {
  item: LectureContent;
  index: number;
  activeVideoUrl: string;
  onPlayVideo: (url: string) => void;
}

function ContentRow({
  item,
  index,
  activeVideoUrl,
  onPlayVideo,
}: ContentRowProps) {
  const isActiveVideo = item.type === "video" && item.url === activeVideoUrl;

  const iconMap = {
    video: Play,
    pdf: FileText,
    document: File,
    link: Link2,
  };
  const colorMap = {
    video: "#6366F1",
    pdf: "#EF4444",
    document: "#F59E0B",
    link: "#06B6D4",
  };

  const Icon = iconMap[item.type];
  const color = colorMap[item.type];

  const handlePress = () => {
    if (item.type === "video") {
      onPlayVideo(item.url);
    } else {
      Linking.openURL(item.url).catch(() => {});
    }
  };

  return (
    <MotiView
      from={{ opacity: 0, translateX: -10 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 270, delay: index * 50 }}
    >
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.85}
        style={{
          backgroundColor: "#fff",
          borderRadius: 14,
          marginBottom: 8,
          flexDirection: "row",
          alignItems: "center",
          padding: 14,
          borderWidth: isActiveVideo ? 2 : 0,
          borderColor: isActiveVideo ? "#6366F1" : "transparent",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.04,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: color + "18",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Icon size={16} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{ color: "#111827", fontSize: 13, fontWeight: "600" }}
            numberOfLines={2}
          >
            {item.label ??
              item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          </Text>
          <Text
            style={{
              color: "#9CA3AF",
              fontSize: 11,
              marginTop: 2,
              textTransform: "capitalize",
            }}
          >
            {item.type}
          </Text>
        </View>
        {isActiveVideo ? (
          <View
            style={{
              backgroundColor: "#6366F1",
              borderRadius: 99,
              paddingHorizontal: 8,
              paddingVertical: 3,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>
              Now
            </Text>
          </View>
        ) : (
          <ChevronRight size={16} color="#D1D5DB" />
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function OfflinePlayerScreen() {
  const { downloadId } = useLocalSearchParams<{ downloadId: string }>();
  const router = useRouter();

  // Read from MMKV student store — cached when student visited lecture screen
  const getLectureDetail = useStudentStore((s) => s.getLectureDetail);
  const lecture = downloadId ? getLectureDetail(downloadId) : null;

  const videoContents =
    lecture?.contents.filter((c) => c.type === "video") ?? [];
  const [activeVideoUrl, setActiveVideoUrl] = useState(
    videoContents[0]?.url ?? "",
  );

  const [isCompleted, setIsCompleted] = useState(false);
  const saveInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Set first video URL when lecture loads
  useEffect(() => {
    if (videoContents.length > 0 && !activeVideoUrl) {
      setActiveVideoUrl(videoContents[0].url);
    }
  }, [lecture]);

  // Read completion from MMKV on focus
  useFocusEffect(
    useCallback(() => {
      if (downloadId) {
        try {
          setIsCompleted(isLectureCompleted(downloadId));
        } catch {
          setIsCompleted(false);
        }
      }
    }, [downloadId]),
  );

  // expo-video player
  const player = useVideoPlayer(activeVideoUrl, (p) => {
    p.loop = false;
    const saved = downloadId ? getVideoProgress(downloadId) : 0;
    if (saved > 0) p.currentTime = saved;
  });

  // Switch video when activeVideoUrl changes
  useEffect(() => {
    if (activeVideoUrl && player) {
      player.replace(activeVideoUrl);
      const saved = downloadId ? getVideoProgress(downloadId) : 0;
      if (saved > 0) player.currentTime = saved;
    }
  }, [activeVideoUrl]);

  // Save progress every 5s + auto-complete at 90%
  useEffect(() => {
    if (!lecture) return;
    saveInterval.current = setInterval(() => {
      if (!downloadId) return;
      try {
        const pos = player.currentTime ?? 0;
        if (pos > 0) saveVideoProgress(downloadId, pos);
        const dur = (player as any).duration ?? 0;
        if (dur > 0 && pos >= dur * 0.9 && !isCompleted) {
          toggleLectureCompleted(downloadId);
          setIsCompleted(true);
        }
      } catch {
        /* ignore */
      }
    }, 5000);
    return () => {
      if (saveInterval.current) clearInterval(saveInterval.current);
    };
  }, [downloadId, player, isCompleted, lecture]);

  const handleToggleComplete = () => {
    if (!downloadId) return;
    try {
      setIsCompleted(toggleLectureCompleted(downloadId));
    } catch {
      /* ignore */
    }
  };

  // ── Not found ────────────────────────────────────────────────────────────
  // Happens if lecture was downloaded but never viewed (detail not in cache)
  if (!lecture) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#030712",
          alignItems: "center",
          justifyContent: "center",
          padding: 32,
        }}
      >
        <Text
          style={{
            color: "#6B7280",
            fontSize: 15,
            textAlign: "center",
            lineHeight: 22,
          }}
        >
          Lecture details not available.{"\n"}Open this lecture online first to
          cache its details.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginTop: 20,
            backgroundColor: "#6366F1",
            borderRadius: 12,
            paddingHorizontal: 20,
            paddingVertical: 10,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#030712" }}>
      {/* ── Video ──────────────────────────────────────────────────────────── */}
      <View
        style={{
          width: SCREEN_W,
          height: (SCREEN_W * 9) / 16,
          backgroundColor: "#000",
        }}
      >
        {videoContents.length > 0 && activeVideoUrl ? (
          <VideoView
            player={player}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
            nativeControls
          />
        ) : (
          <View
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            <Play size={40} color="#374151" />
            <Text style={{ color: "#6B7280", fontSize: 13, marginTop: 10 }}>
              No video content
            </Text>
          </View>
        )}
      </View>

      {/* ── Info panel ───────────────────────────────────────────────────────── */}
      <ScrollView
        style={{ flex: 1, backgroundColor: "#F9FAFB" }}
        contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back + breadcrumb */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: "#E5E7EB",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <ArrowLeft size={18} color="#374151" />
          </Pressable>
          <Text
            style={{ color: "#9CA3AF", fontSize: 11, flex: 1 }}
            numberOfLines={1}
          >
            {lecture.topic.subject.batch.name} · {lecture.topic.subject.name} ·{" "}
            {lecture.topic.name}
          </Text>
        </View>

        {/* Title + complete toggle */}
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <Text
              style={{
                color: "#111827",
                fontSize: 20,
                fontWeight: "700",
                flex: 1,
                marginRight: 12,
                lineHeight: 26,
              }}
            >
              {lecture.title}
            </Text>
            <Pressable onPress={handleToggleComplete} style={{ marginTop: 2 }}>
              {isCompleted ? (
                <CheckCircle2 size={26} color="#10B981" />
              ) : (
                <Circle size={26} color="#D1D5DB" />
              )}
            </Pressable>
          </View>

          {/* Offline badge */}
          <View
            style={{
              alignSelf: "flex-start",
              backgroundColor: "#EEF2FF",
              borderRadius: 99,
              paddingHorizontal: 10,
              paddingVertical: 4,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: "#6366F1", fontSize: 11, fontWeight: "700" }}>
              📥 Offline
            </Text>
          </View>

          {/* Completed banner */}
          {isCompleted && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 14 }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: "#ECFDF5",
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
                marginBottom: 12,
              }}
            >
              <CheckCircle2 size={16} color="#10B981" />
              <Text
                style={{
                  color: "#10B981",
                  fontSize: 13,
                  fontWeight: "600",
                }}
              >
                Marked as complete
              </Text>
            </MotiView>
          )}

          {lecture.description ? (
            <Text
              style={{
                color: "#6B7280",
                fontSize: 13,
                lineHeight: 20,
                marginBottom: 20,
              }}
            >
              {lecture.description}
            </Text>
          ) : null}
        </MotiView>

        {/* ── Content items ──────────────────────────────────────────────────── */}
        <Text
          style={{
            color: "#111827",
            fontSize: 14,
            fontWeight: "700",
            marginBottom: 10,
          }}
        >
          Content ({lecture.contents.length})
        </Text>

        {lecture.contents.length === 0 ? (
          <Text style={{ color: "#9CA3AF", fontSize: 13 }}>
            No content items.
          </Text>
        ) : (
          lecture.contents.map((item, i) => (
            <ContentRow
              key={item.id}
              item={item}
              index={i}
              activeVideoUrl={activeVideoUrl}
              onPlayVideo={setActiveVideoUrl}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
