/**
 * app/(studentDashboard)/downloads/[downloadId].tsx
 * Offline video player for downloaded lectures.
 * expo-video + NativeWind + MMKV.
 */

import React, { useEffect, useRef, useState, useCallback } from "react";
import { View, Text, Pressable, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { MotiView } from "moti";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react-native";

import {
  isLectureCompleted,
  toggleLectureCompleted,
  saveVideoProgress,
  getVideoProgress,
} from "@/utils/storage";
import { CLASS_MAP, LECTURE_MAP } from "@/Mock Data/studentData";

const { width: SCREEN_W } = Dimensions.get("window");

export default function OfflinePlayerScreen() {
  const { downloadId } = useLocalSearchParams<{ downloadId: string }>();
  const router = useRouter();

  const lecture = downloadId ? LECTURE_MAP[downloadId] : null;
  const courseClass = lecture ? CLASS_MAP[lecture.classId] : null;

  const [isCompleted, setIsCompleted] = useState(false);
  const saveInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (downloadId) {
      try {
        setIsCompleted(isLectureCompleted(downloadId));
      } catch {
        setIsCompleted(false);
      }
    }
  }, [downloadId]);

  const player = useVideoPlayer(lecture?.videoUrl ?? "", (p) => {
    p.loop = false;
    const saved = downloadId ? getVideoProgress(downloadId) : 0;
    if (saved > 0) p.currentTime = saved;
  });

  useEffect(() => {
    saveInterval.current = setInterval(() => {
      if (!downloadId) return;
      try {
        const pos = player.currentTime ?? 0;
        if (pos > 0) saveVideoProgress(downloadId, pos);
        if (lecture && pos >= lecture.durationSeconds * 0.9 && !isCompleted) {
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

  if (!lecture || !courseClass) {
    return (
      <View className="flex-1 bg-gray-900 items-center justify-center">
        <Text className="text-gray-400">Lecture not found</Text>
      </View>
    );
  }

  const handleToggleComplete = () => {
    if (!downloadId) return;
    try {
      const next = toggleLectureCompleted(downloadId);
      setIsCompleted(next);
    } catch {
      /* ignore */
    }
  };

  return (
    <View className="flex-1 bg-gray-950">
      {/* Video */}
      <View
        style={{
          width: SCREEN_W,
          height: (SCREEN_W * 9) / 16,
          backgroundColor: "#000",
        }}
      >
        <VideoView
          player={player}
          style={{ width: "100%", height: "100%" }}
          contentFit="contain"
          nativeControls
        />
      </View>

      {/* Info */}
      <View className="flex-1 bg-gray-50 p-5">
        <View className="flex-row items-center mb-4">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-gray-200 items-center justify-center mr-3"
          >
            <ArrowLeft size={18} color="#374151" />
          </Pressable>
          <Text className="text-gray-400 text-sm flex-1" numberOfLines={1}>
            {courseClass.title} · Downloaded
          </Text>
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
        >
          <View className="flex-row items-start justify-between mb-3">
            <Text className="text-gray-900 text-xl font-bold flex-1 mr-3 leading-snug">
              {lecture.title}
            </Text>
            <Pressable onPress={handleToggleComplete} className="mt-1">
              {isCompleted ? (
                <CheckCircle2 size={26} color="#10B981" />
              ) : (
                <Circle size={26} color="#D1D5DB" />
              )}
            </Pressable>
          </View>

          <Text className="text-gray-400 text-sm mb-1">
            {lecture.instructor}
          </Text>
          <Text className="text-gray-400 text-sm mb-4">{lecture.duration}</Text>

          {isCompleted && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-row items-center gap-2 bg-emerald-50 rounded-xl px-4 py-3 mb-4"
            >
              <CheckCircle2 size={16} color="#10B981" />
              <Text className="text-emerald-600 text-sm font-medium">
                Marked as complete
              </Text>
            </MotiView>
          )}

          <Text className="text-gray-600 text-sm leading-relaxed">
            {lecture.description}
          </Text>
        </MotiView>
      </View>
    </View>
  );
}
