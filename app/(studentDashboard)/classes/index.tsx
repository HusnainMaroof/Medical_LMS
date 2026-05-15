/**
 * app/(studentDashboard)/classes/index.tsx
 * Subject → Class hierarchy with search.
 * NativeWind v4 + Moti.
 */

import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { MotiView } from "moti";
import {
  Search,
  X,
  ChevronDown,
  ChevronRight,
  BookOpen,
} from "lucide-react-native";

import { getCompletedLectures } from "@/utils/storage";
import { ClassCard, SubjectCard } from "@/components/student/StudentCards";
import { CLASSES, getClassesForSubject, getLecturesForClass, SUBJECTS } from "@/Mock Data/studentData";

export default function ClassesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(
    new Set([SUBJECTS[0]?.id]), // open first by default
  );

  useFocusEffect(
    useCallback(() => {
      setCompletedIds(getCompletedLectures());
    }, []),
  );

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects((prev) => {
      const next = new Set(prev);
      next.has(subjectId) ? next.delete(subjectId) : next.add(subjectId);
      return next;
    });
  };

  // ─── Search filter ───────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return CLASSES.filter(
      (cls) =>
        cls.title.toLowerCase().includes(q) ||
        cls.instructor.toLowerCase().includes(q) ||
        cls.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ────────────────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: -8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 350 }}
          className="pt-4 pb-4"
        >
          <Text className="text-gray-900 text-2xl font-bold">My Classes</Text>
          <Text className="text-gray-400 text-sm mt-1">
            {CLASSES.length} classes across {SUBJECTS.length} subjects
          </Text>
        </MotiView>

        {/* ── Search bar ────────────────────────────────────────────────────── */}
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 380, delay: 80 }}
          className="mb-5"
        >
          <View className="flex-row items-center bg-white rounded-2xl px-4 py-3 shadow-sm">
            <Search size={18} color="#9CA3AF" />
            <TextInput
              className="flex-1 text-gray-900 text-sm ml-3"
              placeholder="Search classes, instructors, topics…"
              placeholderTextColor="#9CA3AF"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery("")}>
                <X size={16} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
        </MotiView>

        {/* ── Search results ────────────────────────────────────────────────── */}
        {filtered !== null ? (
          <View>
            <Text className="text-gray-500 text-xs font-medium mb-3 uppercase tracking-wide">
              {filtered.length} result{filtered.length !== 1 ? "s" : ""}
            </Text>
            {filtered.length === 0 ? (
              <View className="items-center py-12">
                <BookOpen size={40} color="#D1D5DB" />
                <Text className="text-gray-400 text-sm mt-3">
                  No classes found
                </Text>
              </View>
            ) : (
              filtered.map((cls, i) => {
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
              })
            )}
          </View>
        ) : (
          /* ── Subject accordion ────────────────────────────────────────────── */
          SUBJECTS.map((subject, si) => {
            const classes = getClassesForSubject(subject.id);
            const isOpen = expandedSubjects.has(subject.id);

            return (
              <MotiView
                key={subject.id}
                from={{ opacity: 0, translateY: 12 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "timing", duration: 350, delay: si * 70 }}
                className="mb-2"
              >
                {/* Subject header (tap to expand/collapse) */}
                <TouchableOpacity
                  onPress={() => toggleSubject(subject.id)}
                  activeOpacity={0.85}
                  className="flex-row items-center bg-white rounded-2xl px-4 py-3 shadow-sm"
                  style={{ borderLeftWidth: 4, borderLeftColor: subject.color }}
                >
                  <View
                    className="w-9 h-9 rounded-xl items-center justify-center mr-3"
                    style={{ backgroundColor: subject.color + "18" }}
                  >
                    <BookOpen size={19} color={subject.color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-900 text-base font-bold">
                      {subject.title}
                    </Text>
                    <Text className="text-gray-400 text-xs">
                      {classes.length}{" "}
                      {classes.length === 1 ? "class" : "classes"}
                    </Text>
                  </View>
                  {isOpen ? (
                    <ChevronDown size={18} color="#9CA3AF" />
                  ) : (
                    <ChevronRight size={18} color="#9CA3AF" />
                  )}
                </TouchableOpacity>

                {/* Classes under this subject */}
                {isOpen && (
                  <MotiView
                    from={{ opacity: 0, translateY: -8 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: "timing", duration: 280 }}
                    className="mt-2 ml-3"
                  >
                    {classes.map((cls, ci) => {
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
                                pathname:
                                  "/(studentDashboard)/classes/[classId]",
                                params: { classId: cls.id },
                              })
                            }
                            index={ci}
                          />
                        </React.Fragment>
                      );
                    })}
                  </MotiView>
                )}
              </MotiView>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
