/**
 * app/(student)/classes/index.tsx
 * Enrolled classes list with search + filter.
 * Uses ScrollView (no FlashList dependency required).
 */

import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MotiView } from "moti";
import { Search, SlidersHorizontal } from "lucide-react-native";


import { C, ClassCard, SectionHeader } from "@/components/student/StudentCards";
import { ENROLLED_CLASSES } from "@/Mock Data/studentData";

type FilterKey = "All" | "In Progress" | "Completed" | "New";
const FILTERS: FilterKey[] = ["All", "In Progress", "Completed", "New"];

export default function ClassesIndexScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("All");

  const filtered = useMemo(() => {
    let list = ENROLLED_CLASSES;

    // Apply search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.professor.toLowerCase().includes(q) ||
          c.subject.toLowerCase().includes(q),
      );
    }

    // Apply filter tab
    if (activeFilter === "In Progress") {
      list = list.filter(
        (c) => c.completedLectures > 0 && c.completedLectures < c.totalLectures,
      );
    } else if (activeFilter === "Completed") {
      list = list.filter((c) => c.completedLectures === c.totalLectures);
    } else if (activeFilter === "New") {
      list = list.filter((c) => c.completedLectures === 0);
    }

    return list;
  }, [search, activeFilter]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* ── Header ── */}
      <MotiView
        from={{ opacity: 0, translateY: -8 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 350 }}
        style={styles.header}
      >
        <View>
          <Text style={styles.headerTitle}>My Classes</Text>
          <Text style={styles.headerSub}>
            {ENROLLED_CLASSES.length} enrolled
          </Text>
        </View>
        <Pressable style={styles.filterIcon} hitSlop={8}>
          <SlidersHorizontal size={20} color={C.textPrimary} />
        </Pressable>
      </MotiView>

      {/* ── Search ── */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "timing", duration: 350, delay: 80 }}
        style={styles.searchRow}
      >
        <View style={styles.searchBox}>
          <Search size={16} color={C.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search classes, professors…"
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCapitalize="none"
          />
        </View>
      </MotiView>

      {/* ── Filter Tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setActiveFilter(f)}
            style={[
              styles.filterChip,
              activeFilter === f && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                activeFilter === f && styles.filterChipTextActive,
              ]}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── List ── */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        {filtered.length === 0 ? (
          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={styles.emptyBox}
          >
            <Text style={styles.emptyText}>No classes found</Text>
            <Text style={styles.emptySubText}>Try adjusting your search</Text>
          </MotiView>
        ) : (
          <>
            <SectionHeader
              title={`${filtered.length} ${activeFilter === "All" ? "classes" : activeFilter.toLowerCase()}`}
            />
            {filtered.map((item, i) => (
              <ClassCard
                key={item?.id!}
                item={item}
                index={i}
                onPress={() => router.push(`/(student)/classes/${item.id}` as any)}
              />
            ))}
          </>
        )}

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
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: C.textPrimary,
  },
  headerSub: {
    fontSize: 13,
    color: C.textSecondary,
    marginTop: 2,
  },
  filterIcon: {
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
  searchRow: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: C.textPrimary,
    padding: 0,
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },
  filterChipActive: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: C.textSecondary,
  },
  filterChipTextActive: {
    color: C.white,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  emptyBox: {
    alignItems: "center",
    paddingTop: 60,
    gap: 6,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "700",
    color: C.textPrimary,
  },
  emptySubText: {
    fontSize: 13,
    color: C.textMuted,
  },
});
