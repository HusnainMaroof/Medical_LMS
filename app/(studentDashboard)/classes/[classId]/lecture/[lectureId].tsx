/**
 * app/(studentDashboard)/classes/[classId]/lecture/[lectureId].tsx
 * Full-screen video player.
 * expo-video (SDK 54) + MMKV sync + NativeWind.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { MotiView } from "moti";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ChevronRight,
  Clock,
} from "lucide-react-native";


import {
  isLectureCompleted,
  toggleLectureCompleted,
  saveVideoProgress,
  getVideoProgress,
} from "@/utils/storage";
import { CLASS_MAP, getLecturesForClass, LECTURE_MAP } from "@/Mock Data/studentData";

const { width: SCREEN_W } = Dimensions.get("window");

export default function LecturePlayerScreen() {
  const { classId, lectureId } = useLocalSearchParams<{
    classId: string;
    lectureId: string;
  }>();
  const router = useRouter();

  const lecture = lectureId ? LECTURE_MAP[lectureId] : null;
  const courseClass = classId ? CLASS_MAP[classId] : null;
  const lectures = getLecturesForClass(classId ?? "");

  const [isCompleted, setIsCompleted] = useState(false);
  const saveInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Read completion from MMKV on mount/focus
  useFocusEffect(
    useCallback(() => {
      if (lectureId) {
        try {
          setIsCompleted(isLectureCompleted(lectureId));
        } catch {
          setIsCompleted(false);
        }
      }
    }, [lectureId])
  );

  // Video player — expo-video API
  const player = useVideoPlayer(lecture?.videoUrl ?? "", (p) => {
    p.loop = false;
    // Seek to saved position
    const saved = lectureId ? getVideoProgress(lectureId) : 0;
    if (saved > 0) {
      p.currentTime = saved;
    }
  });

  // Save progress every 5 seconds
  useEffect(() => {
    saveInterval.current = setInterval(() => {
      if (!lectureId) return;
      try {
        const pos = player.currentTime ?? 0;
        if (pos > 0) saveVideoProgress(lectureId, pos);
        // Auto-mark complete when ≥90% watched
        if (
          lecture &&
          pos >= lecture.durationSeconds * 0.9 &&
          !isCompleted
        ) {
          toggleLectureCompleted(lectureId);
          setIsCompleted(true);
        }
      } catch {
        /* ignore */
      }
    }, 5000);
    return () => {
      if (saveInterval.current) clearInterval(saveInterval.current);
    };
  }, [lectureId, player, isCompleted, lecture]);

  if (!lecture || !courseClass) {
    return (
      <View className="flex-1 bg-gray-900 items-center justify-center">
        <Text className="text-gray-400">Lecture not found</Text>
      </View>
    );
  }

  const handleToggleComplete = () => {
    if (!lectureId) return;
    try {
      const next = toggleLectureCompleted(lectureId);
      setIsCompleted(next);
    } catch {
      /* ignore */
    }
  };

  const currentIndex = lectures.findIndex((l) => l.id === lectureId);
  const nextLecture = currentIndex >= 0 ? lectures[currentIndex + 1] : null;

  return (
    <View className="flex-1 bg-gray-950">
      {/* ── Video ──────────────────────────────────────────────────────────── */}
      <View style={{ width: SCREEN_W, height: (SCREEN_W * 9) / 16, backgroundColor: "#000" }}>
        <VideoView
          player={player}
          style={{ width: "100%", height: "100%" }}
          contentFit="contain"
          nativeControls
        />
      </View>

      {/* ── Info + controls ────────────────────────────────────────────────── */}
      <ScrollView
        className="flex-1 bg-gray-50"
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button + class name */}
        <View className="flex-row items-center mb-4">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-gray-200 items-center justify-center mr-3"
          >
            <ArrowLeft size={18} color="#374151" />
          </Pressable>
          <Text className="text-gray-400 text-sm flex-1" numberOfLines={1}>
            {courseClass.title}
          </Text>
        </View>

        {/* Lecture title + complete toggle */}
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
        >
          <View className="flex-row items-start justify-between mb-2">
            <Text
              className="text-gray-900 text-xl font-bold flex-1 mr-3 leading-snug"
            >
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

          <View className="flex-row items-center gap-3 mb-4">
            <Clock size={13} color="#9CA3AF" />
            <Text className="text-gray-400 text-sm">{lecture.duration}</Text>
            <Text className="text-gray-200">·</Text>
            <Text className="text-gray-400 text-sm">{lecture.instructor}</Text>
          </View>

          {isCompleted && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 14 }}
              className="flex-row items-center gap-2 bg-emerald-50 rounded-xl px-4 py-3 mb-4"
            >
              <CheckCircle2 size={16} color="#10B981" />
              <Text className="text-emerald-600 text-sm font-medium">Marked as complete</Text>
            </MotiView>
          )}

          <Text className="text-gray-600 text-sm leading-relaxed mb-6">
            {lecture.description}
          </Text>
        </MotiView>

        {/* ── Lecture list (same class) ───────────────────────────────────── */}
        <Text className="text-gray-900 text-base font-bold mb-3">
          All Lectures
        </Text>
        {lectures.map((lec, i) => {
          const isActive = lec.id === lectureId;
          return (
            <Pressable
              key={lec.id}
              onPress={() => {
                if (!isActive) {
                  router.replace({
                    pathname:
                      "/(studentDashboard)/classes/[classId]/lecture/[lectureId]",
                    params: { classId, lectureId: lec.id },
                  });
                }
              }}
              className="flex-row items-center bg-white rounded-2xl mb-2 p-4 shadow-sm"
              style={isActive ? { borderWidth: 2, borderColor: courseClass.accent } : {}}
            >
              <View
                className="w-7 h-7 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: isActive ? courseClass.accent + "20" : "#F3F4F6" }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: isActive ? courseClass.accent : "#6B7280",
                  }}
                >
                  {lec.order}
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  className="text-gray-900 text-sm font-semibold"
                  numberOfLines={1}
                >
                  {lec.title}
                </Text>
                <Text className="text-gray-400 text-xs mt-0.5">{lec.duration}</Text>
              </View>
              {isActive ? (
                <View
                  className="px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: courseClass.accent }}
                >
                  <Text className="text-white text-xs font-bold">Now</Text>
                </View>
              ) : (
                <ChevronRight size={16} color="#D1D5DB" />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}