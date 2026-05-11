/**
 * app/(student)/classes/[classId]/lecture/[lectureId].tsx
 * Full-screen lecture video player with description + mark complete.
 */

import { ResizeMode, Video } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle,
  Circle,
  Clock,
  Download,
  DownloadCloud,
} from "lucide-react-native";
import { MotiView } from "moti";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { C } from "@/components/student/StudentCards";
import { LECTURE_MAP, LECTURES_BY_CLASS } from "@/Mock Data/studentData";
import {
  getCompletedLectures,
  getDownloadedLectures,
  markLectureCompleted,
  markLectureIncomplete,
  toggleDownload,
} from "@/utils/storage";

const { width: SCREEN_W } = Dimensions.get("window");
const VIDEO_HEIGHT = Math.round(SCREEN_W * (9 / 16));

export default function LecturePlayerScreen() {
  const { classId, lectureId } = useLocalSearchParams<{
    classId: string;
    lectureId: string;
  }>();
  const router = useRouter();

  const [isCompleted, setIsCompleted] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [loadingStorage, setLoadingStorage] = useState(true);
  const [videoStatus, setVideoStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  const lecture = LECTURE_MAP[lectureId];
  // Sibling lectures for "Up Next" section
  const siblings = (LECTURES_BY_CLASS[classId] ?? []).filter(
    (l) => l.id !== lectureId,
  );

  useEffect(() => {
    async function load() {
      const [completed, downloaded] = await Promise.all([
        getCompletedLectures(),
        getDownloadedLectures(),
      ]);
      setIsCompleted(completed.has(lectureId));
      setIsDownloaded(downloaded.has(lectureId));
      setLoadingStorage(false);
    }
    load();
  }, [lectureId]);

  async function handleToggleComplete() {
    if (isCompleted) {
      await markLectureIncomplete(lectureId);
      setIsCompleted(false);
    } else {
      await markLectureCompleted(lectureId);
      setIsCompleted(true);
    }
  }

  async function handleToggleDownload() {
    const result = await toggleDownload(lectureId);
    setIsDownloaded(result);
  }

  if (!lecture) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centeredBox}>
          <Text style={styles.errorText}>Lecture not found</Text>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      {/* ── Video Player ── */}
      <View style={styles.videoWrapper}>
        {videoStatus === "loading" && (
          <View style={styles.videoLoader}>
            <ActivityIndicator color={C.green} size="large" />
          </View>
        )}
        <Video
          source={{ uri: lecture.videoUrl }}
          style={[styles.video, { height: VIDEO_HEIGHT }]}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
          onReadyForDisplay={() => setVideoStatus("ready")}
          onError={() => setVideoStatus("error")}
        />
      </View>

      {/* ── Scrollable content below video ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backIconBtn}
          hitSlop={8}
        >
          <ArrowLeft size={18} color={C.textPrimary} />
          <Text style={styles.backLabel}>Back to class</Text>
        </Pressable>

        {/* ── Title block ── */}
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
          style={styles.titleBlock}
        >
          <View style={styles.orderBadge}>
            <Text style={styles.orderBadgeText}>Lecture {lecture.order}</Text>
          </View>
          <Text style={styles.lectureTitle}>{lecture.title}</Text>
          <View style={styles.metaRow}>
            <Clock size={13} color={C.textMuted} />
            <Text style={styles.metaText}>{lecture.duration}</Text>
          </View>
        </MotiView>

        {/* ── Actions ── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 350, delay: 80 }}
          style={styles.actionsRow}
        >
          {/* Mark complete */}
          <Pressable
            onPress={handleToggleComplete}
            style={[styles.actionBtn, isCompleted && styles.actionBtnActive]}
            disabled={loadingStorage}
          >
            {isCompleted ? (
              <CheckCircle size={18} color={C.green} />
            ) : (
              <Circle size={18} color={C.textMuted} />
            )}
            <Text
              style={[
                styles.actionBtnText,
                isCompleted && styles.actionBtnTextActive,
              ]}
            >
              {isCompleted ? "Completed" : "Mark complete"}
            </Text>
          </Pressable>

          {/* Download */}
          <Pressable
            onPress={handleToggleDownload}
            style={[styles.actionBtn, isDownloaded && styles.actionBtnActive]}
            disabled={loadingStorage}
          >
            {isDownloaded ? (
              <DownloadCloud size={18} color={C.green} />
            ) : (
              <Download size={18} color={C.textMuted} />
            )}
            <Text
              style={[
                styles.actionBtnText,
                isDownloaded && styles.actionBtnTextActive,
              ]}
            >
              {isDownloaded ? "Downloaded" : "Download"}
            </Text>
          </Pressable>
        </MotiView>

        {/* ── Description ── */}
        <MotiView
          from={{ opacity: 0, translateY: 6 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350, delay: 120 }}
          style={styles.descCard}
        >
          <View style={styles.descHeader}>
            <BookOpen size={15} color={C.green} />
            <Text style={styles.descTitle}>About this lecture</Text>
          </View>
          <Text style={styles.descBody}>{lecture.description}</Text>
        </MotiView>

        {/* ── Up Next ── */}
        {siblings.length > 0 && (
          <View style={styles.upNextSection}>
            <Text style={styles.upNextTitle}>More in this class</Text>
            {siblings.slice(0, 4).map((lec) => (
              <Pressable
                key={lec.id}
                onPress={() =>
                  router.replace(
                    `/(student)/classes/${classId}/lecture/${lec.id}` as any,
                  )
                }
                style={({ pressed }) => [
                  styles.siblingRow,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={styles.siblingOrder}>
                  <Text style={styles.siblingOrderText}>{lec.order}</Text>
                </View>
                <View style={styles.siblingInfo}>
                  <Text style={styles.siblingTitle} numberOfLines={2}>
                    {lec.title}
                  </Text>
                  <Text style={styles.siblingDuration}>{lec.duration}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  centeredBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    color: C.textSecondary,
  },
  backBtn: {
    backgroundColor: C.green,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backBtnText: {
    color: C.white,
    fontWeight: "700",
  },

  // Video
  videoWrapper: {
    width: SCREEN_W,
    backgroundColor: "#000",
    position: "relative",
  },
  video: {
    width: SCREEN_W,
    backgroundColor: "#000",
  },
  videoLoader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
    zIndex: 1,
  },

  // Content
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  backIconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  backLabel: {
    fontSize: 13,
    color: C.textSecondary,
    fontWeight: "600",
  },

  // Title
  titleBlock: {
    marginBottom: 16,
    gap: 6,
  },
  orderBadge: {
    alignSelf: "flex-start",
    backgroundColor: C.greenFaint,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  orderBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: C.greenDeep,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  lectureTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: C.textPrimary,
    lineHeight: 26,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaText: {
    fontSize: 13,
    color: C.textMuted,
  },

  // Actions
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },
  actionBtnActive: {
    backgroundColor: C.greenFaint,
    borderColor: C.greenBorder,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: C.textSecondary,
  },
  actionBtnTextActive: {
    color: C.green,
  },

  // Description
  descCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    gap: 8,
  },
  descHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  descTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: C.textPrimary,
  },
  descBody: {
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 20,
  },

  // Up Next
  upNextSection: {
    gap: 8,
    marginBottom: 8,
  },
  upNextTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: C.textPrimary,
    marginBottom: 4,
  },
  siblingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  siblingOrder: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: C.greenFaint,
    alignItems: "center",
    justifyContent: "center",
  },
  siblingOrderText: {
    fontSize: 12,
    fontWeight: "700",
    color: C.green,
  },
  siblingInfo: {
    flex: 1,
    gap: 2,
  },
  siblingTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: C.textPrimary,
    lineHeight: 18,
  },
  siblingDuration: {
    fontSize: 11,
    color: C.textMuted,
  },
});
