/**
 * app/(student)/classes/[classId]/index.tsx
 * Class detail — info + full lecture list for that class.
 */

import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  BookOpen,
  Star,
  Users
} from "lucide-react-native";
import { MotiView } from "moti";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  C,
  LectureRow,
  ProgressRing,
  SectionHeader,
} from "@/components/student/StudentCards";
import { CLASS_DETAIL_MAP, LECTURES_BY_CLASS } from "@/Mock Data/studentData";
import {
  getCompletedLectures,
  getDownloadedLectures,
  recordClassOpened,
} from "@/utils/storage";

export default function ClassDetailScreen() {
  const { classId } = useLocalSearchParams<{ classId: string }>();
  const router = useRouter();

  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const detail = CLASS_DETAIL_MAP[classId];
  const lectures = LECTURES_BY_CLASS[classId] ?? [];

  useEffect(() => {
    async function load() {
      const [c, d] = await Promise.all([
        getCompletedLectures(),
        getDownloadedLectures(),
      ]);
      setCompletedIds(c);
      setDownloadedIds(d);
      await recordClassOpened(classId);
      setLoading(false);
    }
    load();
  }, [classId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator color={C.green} size="large" />
      </SafeAreaView>
    );
  }

  if (!detail) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Class not found</Text>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const completedCount = lectures.filter((l) => completedIds.has(l.id)).length;
  const percent =
    lectures.length > 0
      ? Math.round((completedCount / lectures.length) * 100)
      : 0;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 400 }}
          style={[styles.hero, { backgroundColor: detail.coverColor }]}
        >
          <Pressable onPress={() => router.back()} style={styles.backIconBtn}>
            <ArrowLeft size={20} color={C.white} />
          </Pressable>

          <View style={styles.heroContent}>
            <View style={styles.heroLeft}>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>{detail.tag}</Text>
              </View>
              <Text style={styles.heroTitle}>{detail.title}</Text>
              <Text style={styles.heroProfessor}>{detail.professor}</Text>
            </View>
            <View style={styles.heroRing}>
              <ProgressRing
                percent={percent}
                size={72}
                strokeWidth={6}
                color="#FFFFFF"
                bg="rgba(255,255,255,0.3)"
              />
              <Text style={styles.heroPercent}>{percent}%</Text>
            </View>
          </View>

          {/* Meta row */}
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <Users size={13} color="rgba(255,255,255,0.8)" />
              <Text style={styles.heroMetaText}>
                {detail.students} students
              </Text>
            </View>
            <View style={styles.heroMetaDot} />
            <View style={styles.heroMetaItem}>
              <Star size={13} color="rgba(255,255,255,0.8)" />
              <Text style={styles.heroMetaText}>{detail.rating}</Text>
            </View>
            <View style={styles.heroMetaDot} />
            <View style={styles.heroMetaItem}>
              <BookOpen size={13} color="rgba(255,255,255,0.8)" />
              <Text style={styles.heroMetaText}>
                {completedCount}/{lectures.length} done
              </Text>
            </View>
          </View>
        </MotiView>

        {/* ── Description ── */}
        <MotiView
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350, delay: 100 }}
          style={styles.descriptionCard}
        >
          <Text style={styles.descriptionTitle}>About this course</Text>
          <Text style={styles.descriptionBody}>{detail.description}</Text>
        </MotiView>

        {/* ── Lectures ── */}
        <View style={styles.lecturesSection}>
          <SectionHeader title={`Lectures (${lectures.length})`} />
          {lectures.map((lec, i) => (
            <LectureRow
              key={lec.id}
              lecture={{ ...lec, isCompleted: completedIds.has(lec.id) }}
              isDownloaded={downloadedIds.has(lec.id)}
              index={i}
              onPress={() =>
                router.push(
                  `/(student)/classes/${classId}/lecture/${lec.id}` as any,
                )
              }
            />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 20,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: {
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

  // Hero
  hero: {
    paddingTop: 14,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 16,
  },
  backIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  heroLeft: {
    flex: 1,
    marginRight: 16,
    gap: 6,
  },
  heroPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  heroPillText: {
    fontSize: 10,
    fontWeight: "700",
    color: C.white,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: C.white,
    lineHeight: 26,
  },
  heroProfessor: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  heroRing: {
    alignItems: "center",
    gap: 2,
  },
  heroPercent: {
    fontSize: 13,
    fontWeight: "700",
    color: C.white,
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heroMetaText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
  },
  heroMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.4)",
  },

  // Description
  descriptionCard: {
    marginHorizontal: 20,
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
  descriptionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: C.textPrimary,
  },
  descriptionBody: {
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 20,
  },

  // Lectures
  lecturesSection: {
    paddingHorizontal: 20,
  },
});
