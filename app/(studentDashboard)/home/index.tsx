/**
 * app/(studentDashboard)/home/index.tsx
 * Clean, minimal student dashboard.
 * NativeWind v4 + Moti + MMKV sync reads.
 */

import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  BookOpen,
  CheckCircle2,
  Download,
  TrendingUp,
} from "lucide-react-native";

import {
  getCompletedLectures,
  getDownloadedLectures,
  getTotalDownloadedMB,
  getVideoProgress,
} from "@/utils/storage";
import {
  StatCard,
  SectionHeader,
  RecentLectureCard,
  ClassCard,
} from "@/components/student/StudentCards";
import { CLASS_MAP, CLASSES, DEVICE_STORAGE_TOTAL_MB, formatFileSize, getLecturesForClass, LECTURES } from "@/Mock Data/studentData";

export default function HomeScreen() {
  const router = useRouter();

  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [downloadedMB, setDownloadedMB] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setCompletedIds(getCompletedLectures());
      setDownloadedIds(getDownloadedLectures());
      setDownloadedMB(getTotalDownloadedMB());
    }, []),
  );

  // ─── Stats ──────────────────────────────────────────────────────────────────
  const totalLectures = LECTURES.length;
  const completedCount = completedIds.size;
  const downloadedCount = downloadedIds.size;
  const overallPercent =
    totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;

  // ─── Recent lectures (last 4 with any progress) ─────────────────────────────
  const recentLectures = LECTURES.filter(
    (l) => getVideoProgress(l.id) > 0,
  ).slice(0, 4);

  // ─── In-progress classes (partial completion) ───────────────────────────────
  const inProgressClasses = CLASSES.filter((cls) => {
    const lectures = getLecturesForClass(cls.id);
    const done = lectures.filter((l) => completedIds.has(l.id)).length;
    return done > 0 && done < lectures.length;
  }).slice(0, 3);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ────────────────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          className="pt-4 pb-6"
        >
          <Text className="text-gray-400 text-sm">{greeting} 👋</Text>
          <Text className="text-gray-900 text-2xl font-bold mt-1">
            Dr. Hussnain
          </Text>
        </MotiView>

        {/* ── Overall progress banner ───────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "timing", duration: 450 }}
          className="rounded-3xl p-5 mb-6 overflow-hidden"
          style={{ backgroundColor: "#6366F1" }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-indigo-200 text-sm font-medium">
                Overall Progress
              </Text>
              <Text className="text-white text-4xl font-black mt-1">
                {overallPercent}%
              </Text>
            </View>
            <TrendingUp size={40} color="rgba(255,255,255,0.3)" />
          </View>
          <View className="h-2 bg-white/20 rounded-full overflow-hidden">
            <MotiView
              from={{ width: "0%" }}
              animate={{ width: `${overallPercent}%` as any }}
              transition={{ type: "timing", duration: 800, delay: 200 }}
              style={{
                height: "100%",
                backgroundColor: "#ffffff",
                borderRadius: 999,
              }}
            />
          </View>
          <Text className="text-indigo-100 text-xs mt-2">
            {completedCount} of {totalLectures} lectures complete
          </Text>
        </MotiView>

        {/* ── Stats row ─────────────────────────────────────────────────────── */}
        <View className="flex-row mb-6 -mx-1">
          <StatCard
            label="Classes"
            value={CLASSES.length}
            icon={<BookOpen size={18} color="#6366F1" />}
            accent="#6366F1"
            index={0}
          />
          <StatCard
            label="Completed"
            value={completedCount}
            icon={<CheckCircle2 size={18} color="#10B981" />}
            accent="#10B981"
            index={1}
          />
          <StatCard
            label="Downloads"
            value={downloadedCount}
            icon={<Download size={18} color="#F59E0B" />}
            accent="#F59E0B"
            index={2}
          />
        </View>

        {/* ── Continue watching ─────────────────────────────────────────────── */}
        {recentLectures.length > 0 && (
          <View className="mb-6">
            <SectionHeader title="Continue Watching" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 8 }}
            >
              {recentLectures.map((lec, i) => {
                const cls = CLASS_MAP[lec.classId];
                const posSeconds = getVideoProgress(lec.id);
                const progress = Math.round(
                  (posSeconds / lec.durationSeconds) * 100,
                );
                return (
                  <React.Fragment key={lec.id}>
                    <RecentLectureCard
                      lecture={lec}
                      className={cls?.title ?? ""}
                      accent={cls?.accent ?? "#6366F1"}
                      progress={progress}
                      onPress={() =>
                        router.push({
                          pathname:
                            "/(studentDashboard)/classes/[classId]/lecture/[lectureId]",
                          params: { classId: lec.classId, lectureId: lec.id },
                        })
                      }
                      index={i}
                    />
                  </React.Fragment>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* ── In-progress classes ───────────────────────────────────────────── */}
        {inProgressClasses.length > 0 && (
          <View className="mb-6">
            <SectionHeader
              title="In Progress"
              onSeeAll={() => router.push("/(studentDashboard)/classes")}
            />
            {inProgressClasses.map((cls, i) => {
              const lectures = getLecturesForClass(cls.id);
              const done = lectures.filter((l) =>
                completedIds.has(l.id),
              ).length;
              return (
                <React.Fragment key={cls.id}>
                  <ClassCard
                    courseClass={cls}
                    completedCount={done}
                    onPress={() =>
                      router.push({
                        pathname: "/(studentDashboard)/classes/[classId]",
                        params: { classId: cls.id },
                      })
                    }
                    index={i}
                  />
                </React.Fragment>
              );
            })}
          </View>
        )}

        {/* ── Storage usage ─────────────────────────────────────────────────── */}
        {downloadedMB > 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 200 }}
            className="bg-white rounded-2xl p-4 shadow-sm"
          >
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-gray-900 text-sm font-bold">
                Storage Used
              </Text>
              <Text className="text-gray-400 text-xs">
                {formatFileSize(downloadedMB)} /{" "}
                {formatFileSize(DEVICE_STORAGE_TOTAL_MB)}
              </Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <MotiView
                animate={{
                  width: `${Math.min(
                    (downloadedMB / DEVICE_STORAGE_TOTAL_MB) * 100,
                    100,
                  )}%` as any,
                }}
                transition={{ type: "timing", duration: 600 }}
                style={{
                  height: "100%",
                  backgroundColor:
                    downloadedMB / DEVICE_STORAGE_TOTAL_MB > 0.8
                      ? "#EF4444"
                      : "#6366F1",
                  borderRadius: 999,
                }}
              />
            </View>
          </MotiView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
