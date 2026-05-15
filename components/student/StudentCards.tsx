/**
 * components/student/StudentCards.tsx
 * All shared UI components for the student LMS.
 * NativeWind v4 + Moti animations.
 * Lives at project root /components/ — NEVER inside /app/
 */

import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { MotiView, MotiText } from "moti";
import { Easing } from "react-native-reanimated";
import {
  CheckCircle2,
  PlayCircle,
  Download,
  Trash2,
  Clock,
  Lock,
  BookOpen,
  ChevronRight,
  ArrowRight,
} from "lucide-react-native";
import { CourseClass, Lecture, Subject } from "@/Mock Data/studentData";


// ─── ProgressRing ─────────────────────────────────────────────────────────────

interface ProgressRingProps {
  percent: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export function ProgressRing({
  percent,
  size = 56,
  strokeWidth = 4,
  color = "#6366F1",
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  const cx = size / 2;
  const cy = size / 2;

  // SVG is not available in RN — use a Moti-animated view ring
  const filledDeg = (percent / 100) * 360;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Track */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: "#E5E7EB",
        }}
      />
      {/* Progress overlay — simple bordered arc approximation */}
      <MotiView
        from={{ rotate: "0deg" }}
        animate={{ rotate: `${filledDeg}deg` }}
        transition={{
          type: "timing",
          duration: 600,
          easing: Easing.out(Easing.cubic),
        }}
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: color,
          borderTopColor: "transparent",
          borderLeftColor: percent > 25 ? color : "transparent",
          borderBottomColor: percent > 50 ? color : "transparent",
          borderRightColor: percent > 75 ? color : "transparent",
        }}
      />
      {/* Center text */}
      <Text style={{ fontSize: 11, fontWeight: "700", color }}>
        {Math.round(percent)}%
      </Text>
    </View>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
  index?: number;
}

export function StatCard({
  label,
  value,
  icon,
  accent,
  index = 0,
}: StatCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 400, delay: index * 80 }}
      className="flex-1 bg-white rounded-2xl p-4 mx-1 shadow-sm"
      style={{ minWidth: 90 }}
    >
      <View
        className="w-9 h-9 rounded-xl items-center justify-center mb-3"
        style={{ backgroundColor: accent + "20" }}
      >
        {icon}
      </View>
      <Text className="text-gray-900 text-xl font-bold">{value}</Text>
      <Text className="text-gray-400 text-xs mt-0.5">{label}</Text>
    </MotiView>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────

interface SectionHeaderProps {
  title: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, onSeeAll }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between mb-3">
      <Text className="text-gray-900 text-lg font-bold">{title}</Text>
      {onSeeAll && (
        <TouchableOpacity
          onPress={onSeeAll}
          className="flex-row items-center gap-1"
        >
          <Text className="text-indigo-500 text-sm font-medium">See all</Text>
          <ArrowRight size={14} color="#6366F1" />
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── SubjectCard ──────────────────────────────────────────────────────────────

interface SubjectCardProps {
  subject: Subject;
  classCount: number;
  onPress: () => void;
  index?: number;
}

export function SubjectCard({
  subject,
  classCount,
  onPress,
  index = 0,
}: SubjectCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -16 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 70 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm"
        style={{ borderLeftWidth: 4, borderLeftColor: subject.color }}
      >
        <View
          className="w-11 h-11 rounded-xl items-center justify-center mr-4"
          style={{ backgroundColor: subject.color + "18" }}
        >
          <BookOpen size={22} color={subject.color} />
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 text-base font-semibold">
            {subject.title}
          </Text>
          <Text className="text-gray-400 text-xs mt-0.5">
            {classCount} {classCount === 1 ? "class" : "classes"}
          </Text>
        </View>
        <ChevronRight size={18} color="#9CA3AF" />
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── ClassCard ────────────────────────────────────────────────────────────────

interface ClassCardProps {
  courseClass: CourseClass;
  completedCount: number;
  onPress: () => void;
  index?: number;
}

export function ClassCard({
  courseClass,
  completedCount,
  onPress,
  index = 0,
}: ClassCardProps) {
  const percent =
    courseClass.totalLectures > 0
      ? Math.round((completedCount / courseClass.totalLectures) * 100)
      : 0;

  const levelColor =
    courseClass.level === "Beginner"
      ? "#10B981"
      : courseClass.level === "Intermediate"
        ? "#F59E0B"
        : "#EF4444";

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 380, delay: index * 80 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.88}
        className="bg-white rounded-2xl overflow-hidden mb-3 shadow-sm"
      >
        {/* Colour header strip */}
        <View className="h-2" style={{ backgroundColor: courseClass.accent }} />
        <View className="p-4">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1 mr-3">
              <Text className="text-gray-900 text-base font-bold leading-snug">
                {courseClass.title}
              </Text>
              <Text className="text-gray-400 text-xs mt-1">
                {courseClass.instructor}
              </Text>
            </View>
            <ProgressRing
              percent={percent}
              size={48}
              color={courseClass.accent}
            />
          </View>

          {/* Tags */}
          <View className="flex-row flex-wrap gap-1 mb-3">
            {courseClass.tags.slice(0, 3).map((tag) => (
              <View
                key={tag}
                className="px-2 py-0.5 rounded-full"
                style={{ backgroundColor: courseClass.accent + "15" }}
              >
                <Text
                  style={{
                    color: courseClass.accent,
                    fontSize: 10,
                    fontWeight: "600",
                  }}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="text-gray-400 text-xs">
              {completedCount}/{courseClass.totalLectures} lectures
            </Text>
            <View
              className="px-2 py-0.5 rounded-full"
              style={{ backgroundColor: levelColor + "18" }}
            >
              <Text
                style={{ color: levelColor, fontSize: 10, fontWeight: "700" }}
              >
                {courseClass.level}
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          <View className="h-1.5 bg-gray-100 rounded-full mt-3 overflow-hidden">
            <MotiView
              from={{ width: "0%" }}
              animate={{ width: `${percent}%` as any }}
              transition={{
                type: "timing",
                duration: 600,
                delay: index * 80 + 200,
              }}
              style={{
                height: "100%",
                backgroundColor: courseClass.accent,
                borderRadius: 999,
              }}
            />
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── LectureRow ───────────────────────────────────────────────────────────────

export interface LectureRowProps {
  lecture: Lecture & { isCompleted: boolean };
  isDownloaded: boolean;
  downloadProgress: number | null; // null = not downloading, 0-100 = in progress
  index: number;
  onPress: () => void;
  onDownloadToggle: () => void;
}

export function LectureRow({
  lecture,
  isDownloaded,
  downloadProgress,
  index,
  onPress,
  onDownloadToggle,
}: LectureRowProps) {
  const isDownloading = downloadProgress !== null && !isDownloaded;

  return (
    <MotiView
      from={{ opacity: 0, translateX: -12 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 300, delay: index * 60 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        className="bg-white rounded-2xl mb-2 overflow-hidden"
      >
        <View className="flex-row items-center p-4">
          {/* Order badge */}
          <View
            className="w-8 h-8 rounded-full items-center justify-center mr-3"
            style={{
              backgroundColor: lecture.isCompleted
                ? "#10B981" + "20"
                : "#F3F4F6",
            }}
          >
            {lecture.isCompleted ? (
              <CheckCircle2 size={16} color="#10B981" />
            ) : (
              <Text className="text-gray-500 text-xs font-bold">
                {lecture.order}
              </Text>
            )}
          </View>

          {/* Title + meta */}
          <View className="flex-1 mr-2">
            <Text
              className="text-gray-900 text-sm font-semibold leading-snug"
              numberOfLines={2}
            >
              {lecture.title}
            </Text>
            <View className="flex-row items-center gap-2 mt-1">
              <Clock size={11} color="#9CA3AF" />
              <Text className="text-gray-400 text-xs">{lecture.duration}</Text>
              <Text className="text-gray-200">·</Text>
              <Text className="text-gray-400 text-xs">
                {lecture.fileSizeMB.toFixed(0)} MB
              </Text>
            </View>
          </View>

          {/* Download / delete button */}
          <TouchableOpacity
            onPress={onDownloadToggle}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="w-8 h-8 items-center justify-center rounded-full"
            style={{ backgroundColor: isDownloaded ? "#FEE2E2" : "#F3F4F6" }}
          >
            {isDownloading ? (
              <ActivityIndicator size="small" color="#6366F1" />
            ) : isDownloaded ? (
              <Trash2 size={15} color="#EF4444" />
            ) : (
              <Download size={15} color="#6B7280" />
            )}
          </TouchableOpacity>
        </View>

        {/* Download progress bar */}
        {isDownloading && downloadProgress !== null && (
          <View>
            <View className="h-0.5 bg-gray-100 mx-4 mb-3 rounded-full overflow-hidden">
              <MotiView
                animate={{ width: `${downloadProgress}%` as any }}
                transition={{ type: "timing", duration: 200 }}
                style={{
                  height: "100%",
                  backgroundColor: "#6366F1",
                  borderRadius: 999,
                }}
              />
            </View>
            <Text className="text-xs text-indigo-400 font-medium text-center mb-2">
              Downloading… {Math.round(downloadProgress)}%
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── RecentLectureCard ────────────────────────────────────────────────────────

interface RecentLectureCardProps {
  lecture: Lecture;
  className: string;
  accent: string;
  progress: number; // 0-100
  onPress: () => void;
  index?: number;
}

export function RecentLectureCard({
  lecture,
  className: courseTitle,
  accent,
  progress,
  onPress,
  index = 0,
}: RecentLectureCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 350, delay: index * 80 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.88}
        className="bg-white rounded-2xl mr-3 overflow-hidden shadow-sm"
        style={{ width: 220 }}
      >
        {/* Accent strip */}
        <View style={{ height: 3, backgroundColor: accent }} />
        <View className="p-4">
          <View
            className="w-10 h-10 rounded-xl items-center justify-center mb-3"
            style={{ backgroundColor: accent + "18" }}
          >
            <PlayCircle size={22} color={accent} />
          </View>
          <Text
            className="text-gray-900 text-sm font-bold leading-snug"
            numberOfLines={2}
          >
            {lecture.title}
          </Text>
          <Text className="text-gray-400 text-xs mt-1 mb-3" numberOfLines={1}>
            {courseTitle}
          </Text>
          {/* Progress */}
          <View className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <View
              style={{
                height: "100%",
                width: `${progress}%`,
                backgroundColor: accent,
                borderRadius: 999,
              }}
            />
          </View>
          <Text className="text-gray-400 text-xs mt-1">
            {Math.round(progress)}% watched
          </Text>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
}

// ─── DownloadRow ──────────────────────────────────────────────────────────────

interface DownloadRowProps {
  lecture: Lecture;
  accent: string;
  onPlay: () => void;
  onDelete: () => void;
  index?: number;
}

export function DownloadRow({
  lecture,
  accent,
  onPlay,
  onDelete,
  index = 0,
}: DownloadRowProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -12 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: "timing", duration: 320, delay: index * 70 }}
    >
      <View className="bg-white rounded-2xl mb-2 flex-row items-center p-4 shadow-sm">
        <TouchableOpacity
          onPress={onPlay}
          activeOpacity={0.85}
          className="w-10 h-10 rounded-xl items-center justify-center mr-4"
          style={{ backgroundColor: accent + "18" }}
        >
          <PlayCircle size={22} color={accent} />
        </TouchableOpacity>

        <View className="flex-1 mr-3">
          <Text
            className="text-gray-900 text-sm font-semibold"
            numberOfLines={2}
          >
            {lecture.title}
          </Text>
          <View className="flex-row items-center gap-2 mt-1">
            <Clock size={11} color="#9CA3AF" />
            <Text className="text-gray-400 text-xs">{lecture.duration}</Text>
            <Text className="text-gray-200">·</Text>
            <Text className="text-gray-400 text-xs">
              {lecture.fileSizeMB.toFixed(0)} MB
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onDelete}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="w-8 h-8 items-center justify-center rounded-full bg-red-50"
        >
          <Trash2 size={15} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </MotiView>
  );
}
