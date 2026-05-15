/**
 * app/(studentDashboard)/downloads/index.tsx
 * List of all downloaded lectures with storage bar.
 * NativeWind v4 + Moti + MMKV sync.
 */

import React, { useState, useCallback } from "react";
import { View, Text, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { MotiView } from "moti";
import { Download, HardDrive, Inbox } from "lucide-react-native";

import {
  getDownloadedLectures,
  removeDownload,
  getTotalDownloadedMB,
} from "@/utils/storage";
import { DownloadRow } from "@/components/student/StudentCards";
import { CLASS_MAP, DEVICE_STORAGE_TOTAL_MB, formatFileSize, LECTURE_MAP, LECTURES } from "@/Mock Data/studentData";

export default function DownloadsScreen() {
  const router = useRouter();
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [totalMB, setTotalMB] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const ids = getDownloadedLectures();
      setDownloadedIds(ids);
      setTotalMB(getTotalDownloadedMB());
    }, []),
  );

  const downloadedLectures = LECTURES.filter((l) => downloadedIds.has(l.id));
  const storagePercent = Math.min(
    (totalMB / DEVICE_STORAGE_TOTAL_MB) * 100,
    100,
  );

  const handleDelete = (lectureId: string) => {
    const lec = LECTURE_MAP[lectureId];
    Alert.alert(
      "Remove Download",
      `Remove "${lec?.title ?? "lecture"}" from downloads?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            removeDownload(lectureId);
            setDownloadedIds((prev) => {
              const next = new Set(prev);
              next.delete(lectureId);
              return next;
            });
            setTotalMB(getTotalDownloadedMB());
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-5 pt-4 pb-3">
        <Text className="text-gray-900 text-2xl font-bold">Downloads</Text>
        <Text className="text-gray-400 text-sm mt-1">
          {downloadedLectures.length} lecture
          {downloadedLectures.length !== 1 ? "s" : ""} saved offline
        </Text>
      </View>

      {/* ── Storage bar ─────────────────────────────────────────────────────── */}
      <MotiView
        from={{ opacity: 0, translateY: 8 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380 }}
        className="mx-5 mb-4 bg-white rounded-2xl p-4 shadow-sm"
      >
        <View className="flex-row items-center mb-2">
          <HardDrive size={16} color="#6366F1" />
          <Text className="text-gray-900 text-sm font-bold ml-2">
            Device Storage
          </Text>
          <Text className="text-gray-400 text-xs ml-auto">
            {formatFileSize(totalMB)} /{" "}
            {formatFileSize(DEVICE_STORAGE_TOTAL_MB)}
          </Text>
        </View>
        <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <MotiView
            animate={{ width: `${storagePercent}%` as any }}
            transition={{ type: "timing", duration: 600 }}
            style={{
              height: "100%",
              backgroundColor: storagePercent > 80 ? "#EF4444" : "#6366F1",
              borderRadius: 999,
            }}
          />
        </View>
      </MotiView>

      {/* ── List ────────────────────────────────────────────────────────────── */}
      {downloadedLectures.length === 0 ? (
        <View className="flex-1 items-center justify-center pb-16">
          <Inbox size={48} color="#D1D5DB" />
          <Text className="text-gray-400 text-base font-medium mt-4">
            No downloads yet
          </Text>
          <Text className="text-gray-300 text-sm mt-1 text-center px-8">
            Tap the download icon on any lecture to save it for offline viewing.
          </Text>
        </View>
      ) : (
        <FlashList
          data={downloadedLectures}
          estimatedItemSize={76}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          renderItem={({ item, index }) => {
            const cls = CLASS_MAP[item.classId];
            return (
              <DownloadRow
                lecture={item}
                accent={cls?.accent ?? "#6366F1"}
                onPlay={() =>
                  router.push({
                    pathname:
                      "/(studentDashboard)/classes/[classId]/lecture/[lectureId]",
                    params: { classId: item.classId, lectureId: item.id },
                  })
                }
                onDelete={() => handleDelete(item.id)}
                index={index}
              />
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
