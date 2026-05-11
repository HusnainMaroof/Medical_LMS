/**
 * app/(student)/home/index.tsx
 * Student dashboard / home screen.
 */

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MotiView } from "moti";
import { BookOpen, Flame, Clock, TrendingUp, Bell } from "lucide-react-native";


import {
  C,
  ProgressRing,
  StatCard,
  SectionHeader,
  RecentLectureCard,
  ClassCard,
} from "@/components/student/StudentCards";
import { ENROLLED_CLASSES, RECENT_LECTURES, STUDENT_PROFILE } from "@/Mock Data/studentData";

export default function StudentHomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate async data load (replace with real API call)
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, []);

  const overallPercent =
    STUDENT_PROFILE.totalLectures > 0
      ? Math.round(
          (STUDENT_PROFILE.completedLectures / STUDENT_PROFILE.totalLectures) *
            100,
        )
      : 0;

  // In-progress classes (not yet 100%)
  const inProgressClasses = ENROLLED_CLASSES.filter(
    (c) => c.completedLectures < c.totalLectures,
  ).slice(0, 3);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator color={C.green} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.greeting}>Good morning 👋</Text>
            <Text style={styles.name}>{STUDENT_PROFILE.name}</Text>
            <Text style={styles.program}>{STUDENT_PROFILE.program}</Text>
          </View>
          <Pressable style={styles.bellBtn} hitSlop={8}>
            <Bell size={22} color={C.textPrimary} />
          </Pressable>
        </MotiView>

        {/* ── Overall Progress Banner ── */}
        <MotiView
          from={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "timing", duration: 400, delay: 100 }}
          style={styles.progressBanner}
        >
          <View style={styles.progressBannerLeft}>
            <Text style={styles.bannerLabel}>Overall Progress</Text>
            <Text style={styles.bannerPercent}>{overallPercent}%</Text>
            <Text style={styles.bannerSub}>
              {STUDENT_PROFILE.completedLectures} of{" "}
              {STUDENT_PROFILE.totalLectures} lectures
            </Text>
            <View style={styles.bannerBarTrack}>
              <View
                style={[styles.bannerBarFill, { width: `${overallPercent}%` }]}
              />
            </View>
          </View>
          <ProgressRing
            percent={overallPercent}
            size={88}
            strokeWidth={7}
            color="#FFFFFF"
            bg="rgba(255,255,255,0.25)"
          />
        </MotiView>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <StatCard
            label="Day Streak"
            value={`${STUDENT_PROFILE.streak}🔥`}
            icon={<Flame size={18} color={C.green} />}
            index={0}
          />
          <StatCard
            label="Hours Studied"
            value={STUDENT_PROFILE.totalHours}
            icon={<Clock size={18} color={C.green} />}
            index={1}
          />
          <StatCard
            label="Courses"
            value={ENROLLED_CLASSES.length}
            icon={<BookOpen size={18} color={C.green} />}
            index={2}
          />
        </View>

        {/* ── Continue Watching ── */}
        {RECENT_LECTURES.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Continue Watching"
              actionLabel="See all"
              onAction={() => router.push("/(student)/classes" as any)}
            />
            {RECENT_LECTURES.map((lec, i) => (
              <RecentLectureCard
                key={lec.id}
                title={lec.title}
                className={lec.className}
                duration={lec.duration}
                classColor={lec.classColor}
                index={i}
                onPress={() =>
                  router.push(
                    `/(student)/classes/${lec.classId}/lecture/${lec.id}` as any,
                  )
                }
              />
            ))}
          </View>
        )}

        {/* ── In-Progress Classes ── */}
        {inProgressClasses.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="In Progress"
              actionLabel="All classes"
              onAction={() => router.push("/(student)/classes" as any)}
            />
            {inProgressClasses.map((cls, i) => (
              <ClassCard
                key={cls.id}
                item={cls}
                index={i}
                onPress={() => router.push(`/(student)/classes/${cls.id}` as any)}
              />
            ))}
          </View>
        )}

        {/* Bottom spacing */}
        <View style={{ height: 32 }} />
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
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingTop: 4,
  },
  greeting: {
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 2,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: C.textPrimary,
  },
  program: {
    fontSize: 13,
    color: C.textSecondary,
    marginTop: 2,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  progressBanner: {
    backgroundColor: C.green,
    borderRadius: 20,
    padding: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    shadowColor: C.green,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  progressBannerLeft: {
    flex: 1,
    marginRight: 16,
  },
  bannerLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  bannerPercent: {
    fontSize: 36,
    fontWeight: "800",
    color: C.white,
    lineHeight: 42,
  },
  bannerSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 12,
  },
  bannerBarTrack: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 3,
    overflow: "hidden",
  },
  bannerBarFill: {
    height: "100%",
    backgroundColor: C.white,
    borderRadius: 3,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  section: {
    marginBottom: 28,
  },
});
