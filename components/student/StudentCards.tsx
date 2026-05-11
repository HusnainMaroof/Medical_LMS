/**
 * components/student/StudentCards.tsx
 * Reusable UI components used across student home and classes screens.
 * Keep this file as the single import source for shared student UI.
 */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { MotiView } from "moti";
import Svg, { Circle } from "react-native-svg";
import {
  CheckCircle,
  PlayCircle,
  Clock,
  ChevronRight,
} from "lucide-react-native";
import { EnrolledClass, Lecture } from "@/Mock Data/studentData";

// ─── Design Tokens ─────────────────────────────────────────────────────────────

export const C = {
  bg: "#F7F8FC",
  white: "#FFFFFF",
  green: "#22C55E",
  greenFaint: "#F0FDF4",
  greenMid: "#DCFCE7",
  greenBorder: "#86EFAC",
  greenDeep: "#16A34A",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  shadow: "#000000",
} as const;

// ─── ProgressRing ──────────────────────────────────────────────────────────────

type ProgressRingProps = {
  percent: number; // 0–100
  size?: number;
  strokeWidth?: number;
  color?: string;
  bg?: string;
};

export function ProgressRing({
  percent,
  size = 56,
  strokeWidth = 5,
  color = C.green,
  bg = C.greenMid,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(percent, 100) / 100);

  return (
    <Svg width={size} height={size}>
      {/* Track */}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={bg}
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Progress */}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        rotation="-90"
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

type StatCardProps = {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  index?: number;
};

export function StatCard({ label, value, icon, index = 0 }: StatCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 80 }}
      style={styles.statCard}
    >
      <View style={styles.statIconBox}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </MotiView>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

// ─── LectureRow ───────────────────────────────────────────────────────────────

type LectureRowProps = {
  lecture: Lecture;
  isDownloaded?: boolean;
  onPress: () => void;
  index?: number;
};

export function LectureRow({
  lecture,
  isDownloaded = false,
  onPress,
  index = 0,
}: LectureRowProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -10 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 300, delay: index * 60 }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.lectureRow,
          pressed && styles.lectureRowPressed,
        ]}
      >
        {/* Order badge */}
        <View
          style={[
            styles.lectureBadge,
            lecture.isCompleted && styles.lectureBadgeCompleted,
          ]}
        >
          {lecture.isCompleted ? (
            <CheckCircle size={16} color={C.green} />
          ) : (
            <Text style={styles.lectureBadgeText}>{lecture.order}</Text>
          )}
        </View>

        {/* Info */}
        <View style={styles.lectureInfo}>
          <Text
            style={[
              styles.lectureName,
              lecture.isCompleted && styles.lectureNameCompleted,
            ]}
            numberOfLines={2}
          >
            {lecture.title}
          </Text>
          <View style={styles.lectureMeta}>
            <Clock size={11} color={C.textMuted} />
            <Text style={styles.lectureMetaText}>{lecture.duration}</Text>
            {isDownloaded && <View style={styles.downloadedDot} />}
          </View>
        </View>

        {/* Play */}
        <PlayCircle
          size={28}
          color={lecture.isCompleted ? C.textMuted : C.green}
        />
      </Pressable>
    </MotiView>
  );
}

// ─── ClassCard ────────────────────────────────────────────────────────────────

type ClassCardProps = {
  item: EnrolledClass;
  onPress: () => void;
  index?: number;
};

export function ClassCard({ item, onPress, index = 0 }: ClassCardProps) {
  const percent =
    item.totalLectures > 0
      ? Math.round((item.completedLectures / item.totalLectures) * 100)
      : 0;

  const isComplete = percent === 100;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 70 }}
      style={styles.classCardWrapper}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.classCard,
          pressed && styles.classCardPressed,
        ]}
      >
        {/* Color strip */}
        <View
          style={[styles.classStrip, { backgroundColor: item.coverColor }]}
        />

        {/* Content */}
        <View style={styles.classContent}>
          <View style={styles.classTop}>
            <View style={styles.classInfo}>
              <View style={styles.tagPill}>
                <Text style={styles.tagText}>{item.tag}</Text>
              </View>
              <Text style={styles.className} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.classProfessor} numberOfLines={1}>
                {item.professor}
              </Text>
            </View>

            {/* Progress Ring */}
            <View style={styles.classRingBox}>
              <ProgressRing
                percent={percent}
                size={52}
                color={item.coverColor}
              />
              <Text style={[styles.classRingLabel, { color: item.coverColor }]}>
                {percent}%
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${percent}%`, backgroundColor: item.coverColor },
              ]}
            />
          </View>

          {/* Footer */}
          <View style={styles.classFooter}>
            <Text style={styles.classFooterText}>
              {item.completedLectures}/{item.totalLectures} lectures
            </Text>
            {isComplete ? (
              <View style={styles.completedBadge}>
                <CheckCircle size={12} color={C.green} />
                <Text style={styles.completedBadgeText}>Done</Text>
              </View>
            ) : (
              <View style={styles.continueBtn}>
                <Text style={styles.continueBtnText}>Continue</Text>
                <ChevronRight size={12} color={C.green} />
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </MotiView>
  );
}

// ─── RecentLectureCard ────────────────────────────────────────────────────────

type RecentLectureCardProps = {
  title: string;
  className: string;
  duration: string;
  classColor: string;
  onPress: () => void;
  index?: number;
};

export function RecentLectureCard({
  title,
  className,
  duration,
  classColor,
  onPress,
  index = 0,
}: RecentLectureCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "timing", duration: 300, delay: index * 80 }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.recentCard,
          pressed && styles.recentCardPressed,
        ]}
      >
        {/* Icon area */}
        <View
          style={[styles.recentIconBox, { backgroundColor: classColor + "22" }]}
        >
          <PlayCircle size={28} color={classColor} />
        </View>

        <View style={styles.recentInfo}>
          <Text style={styles.recentClassName} numberOfLines={1}>
            {className}
          </Text>
          <Text style={styles.recentTitle} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.lectureMeta}>
            <Clock size={11} color={C.textMuted} />
            <Text style={styles.lectureMetaText}>{duration}</Text>
          </View>
        </View>

        <ChevronRight size={18} color={C.textMuted} />
      </Pressable>
    </MotiView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // StatCard
  statCard: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    shadowColor: C.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.greenFaint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: C.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: C.textSecondary,
    marginTop: 2,
    textAlign: "center",
  },

  // SectionHeader
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: C.textPrimary,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: "600",
    color: C.green,
  },

  // LectureRow
  lectureRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    shadowColor: C.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  lectureRowPressed: {
    opacity: 0.75,
  },
  lectureBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: C.greenFaint,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  lectureBadgeCompleted: {
    backgroundColor: C.greenFaint,
    borderColor: C.green,
  },
  lectureBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: C.green,
  },
  lectureInfo: {
    flex: 1,
    gap: 4,
  },
  lectureName: {
    fontSize: 14,
    fontWeight: "600",
    color: C.textPrimary,
    lineHeight: 19,
  },
  lectureNameCompleted: {
    color: C.textSecondary,
  },
  lectureMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  lectureMetaText: {
    fontSize: 11,
    color: C.textMuted,
  },
  downloadedDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.green,
    marginLeft: 4,
  },

  // ClassCard
  classCardWrapper: {
    marginBottom: 12,
  },
  classCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
    shadowColor: C.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  classCardPressed: {
    opacity: 0.8,
  },
  classStrip: {
    width: 5,
  },
  classContent: {
    flex: 1,
    padding: 14,
    gap: 10,
  },
  classTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  classInfo: {
    flex: 1,
    marginRight: 12,
    gap: 4,
  },
  tagPill: {
    alignSelf: "flex-start",
    backgroundColor: C.greenFaint,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "700",
    color: C.greenDeep,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  className: {
    fontSize: 15,
    fontWeight: "700",
    color: C.textPrimary,
    lineHeight: 21,
  },
  classProfessor: {
    fontSize: 12,
    color: C.textSecondary,
  },
  classRingBox: {
    alignItems: "center",
    gap: 2,
  },
  classRingLabel: {
    fontSize: 11,
    fontWeight: "700",
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: C.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  classFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  classFooterText: {
    fontSize: 12,
    color: C.textSecondary,
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.greenFaint,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  completedBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: C.green,
  },
  continueBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  continueBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: C.green,
  },

  // RecentLectureCard
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    shadowColor: C.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  recentCardPressed: {
    opacity: 0.75,
  },
  recentIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  recentInfo: {
    flex: 1,
    gap: 3,
  },
  recentClassName: {
    fontSize: 11,
    fontWeight: "600",
    color: C.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: C.textPrimary,
    lineHeight: 19,
  },
});
