/**
 * app/(studentDashboard)/classes/[classId]/index.tsx
 * Class detail: hero banner + lecture list with download progress.
 * NativeWind v4 + Moti + MMKV sync.
 */

import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  BookOpen,
  User,
  Clock,
} from "lucide-react-native";


import {
  getCompletedLectures,
  getDownloadedLectures,
  toggleDownload,
  getDownloadProgress,
  setDownloadProgress,
  clearDownloadProgress,
  recordClassOpened,
} from "@/utils/storage";
import { LectureRow, ProgressRing } from "@/components/student/StudentCards";
import { CLASS_MAP, getLecturesForClass, SUBJECT_MAP } from "@/Mock Data/studentData";

// ─── Download simulation ──────────────────────────────────────────────────────
// Simulates a realistic download with variable speed chunks.

function simulateDownload(
  lectureId: string,
  onProgress: (p: number) => void,
  onDone: () => void
): () => void {
  let cancelled = false;
  let progress = 0;

  const tick = () => {
    if (cancelled) return;
    // variable chunk size 2-7% per tick for realism
    const chunk = 2 + Math.random() * 5;
    progress = Math.min(progress + chunk, 100);
    setDownloadProgress(lectureId, progress);
    onProgress(progress);
    if (progress >= 100) {
      onDone();
    } else {
      setTimeout(tick, 150 + Math.random() * 100);
    }
  };

  setTimeout(tick, 200);
  return () => { cancelled = true; };
}

export default function ClassDetailScreen() {
  const { classId } = useLocalSearchParams<{ classId: string }>();
  const router = useRouter();

  const courseClass = CLASS_MAP[classId ?? ""];
  const lectures = getLecturesForClass(classId ?? "");

  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  // Map of lectureId → download progress (0-100) or null
  const [downloadProgress, setDownloadProgressState] = useState<
    Record<string, number | null>
  >({});

  // Keep cancel functions for in-flight downloads
  const cancelRefs = useRef<Record<string, (() => void) | null>>({});

  useFocusEffect(
    useCallback(() => {
      if (classId) recordClassOpened(classId);
      setCompletedIds(getCompletedLectures());
      setDownloadedIds(getDownloadedLectures());
    }, [classId])
  );

  if (!courseClass) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-400">Class not found</Text>
      </SafeAreaView>
    );
  }

  const completedCount = lectures.filter((l) => completedIds.has(l.id)).length;
  const totalCount = lectures.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const subject = SUBJECT_MAP[courseClass.subjectId];

  const handleDownloadToggle = (lectureId: string) => {
    if (downloadedIds.has(lectureId)) {
      // Already downloaded → delete
      toggleDownload(lectureId);
      setDownloadedIds((prev) => {
        const next = new Set(prev);
        next.delete(lectureId);
        return next;
      });
      clearDownloadProgress(lectureId);
      return;
    }

    const inProgress = downloadProgress[lectureId] !== null && downloadProgress[lectureId] !== undefined;
    if (inProgress) {
      // Cancel in-flight download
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
      (p) => {
        setDownloadProgressState((prev) => ({ ...prev, [lectureId]: p }));
      },
      () => {
        // Download complete
        toggleDownload(lectureId);
        setDownloadedIds((prev) => new Set([...prev, lectureId]));
        setDownloadProgressState((prev) => ({ ...prev, [lectureId]: null }));
        clearDownloadProgress(lectureId);
        cancelRefs.current[lectureId] = null;
      }
    );

    cancelRefs.current[lectureId] = cancel;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 400 }}
          className="px-5 pt-4 pb-6"
          style={{ backgroundColor: courseClass.accent }}
        >
          {/* Back button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-white/20 items-center justify-center mb-5"
          >
            <ArrowLeft size={18} color="#fff" />
          </TouchableOpacity>

          {/* Subject pill */}
          {subject && (
            <View className="self-start bg-white/20 rounded-full px-3 py-1 mb-3">
              <Text className="text-white text-xs font-semibold">{subject.title}</Text>
            </View>
          )}

          <Text className="text-white text-2xl font-bold leading-snug mb-1">
            {courseClass.title}
          </Text>
          <Text className="text-white/70 text-sm mb-5">
            {courseClass.description}
          </Text>

          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-1">
              <User size={13} color="rgba(255,255,255,0.7)" />
              <Text className="text-white/70 text-xs">{courseClass.instructor}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <BookOpen size={13} color="rgba(255,255,255,0.7)" />
              <Text className="text-white/70 text-xs">{totalCount} lectures</Text>
            </View>
          </View>

          {/* Progress bar */}
          <View className="mt-5">
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-white/70 text-xs">Progress</Text>
              <Text className="text-white text-xs font-bold">{percent}%</Text>
            </View>
            <View className="h-1.5 bg-white/20 rounded-full overflow-hidden">
              <MotiView
                from={{ width: "0%" }}
                animate={{ width: `${percent}%` as any }}
                transition={{ type: "timing", duration: 700, delay: 100 }}
                style={{ height: "100%", backgroundColor: "#fff", borderRadius: 999 }}
              />
            </View>
            <Text className="text-white/60 text-xs mt-1.5">
              {completedCount}/{totalCount} completed
            </Text>
          </View>
        </MotiView>

        {/* ── Lectures ──────────────────────────────────────────────────────── */}
        <View className="px-5 pt-5">
          <Text className="text-gray-900 text-base font-bold mb-3">Lectures</Text>
          {lectures.map((lec, i) => (
            <React.Fragment key={lec.id}>
              <LectureRow
                lecture={{ ...lec, isCompleted: completedIds.has(lec.id) }}
                isDownloaded={downloadedIds.has(lec.id)}
                downloadProgress={downloadProgress[lec.id] ?? null}
                index={i}
                onPress={() =>
                  router.push({
                    pathname:
                      "/(studentDashboard)/classes/[classId]/lecture/[lectureId]",
                    params: { classId, lectureId: lec.id },
                  })
                }
                onDownloadToggle={() => handleDownloadToggle(lec.id)}
              />
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}