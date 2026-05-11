/**
 * utils/storage.ts
 * Typed AsyncStorage abstraction layer.
 * All keys are namespaced to avoid collisions.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  COMPLETED_LECTURES: "student:completedLectures", // Set<lectureId>
  DOWNLOADED_LECTURES: "student:downloadedLectures", // Set<lectureId>
  LAST_OPENED_CLASS: "student:lastOpenedClass", // Record<classId, ISO string>
} as const;

// ─── Completed Lectures ───────────────────────────────────────────────────────

export async function getCompletedLectures(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPLETED_LECTURES);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export async function markLectureCompleted(lectureId: string): Promise<void> {
  try {
    const current = await getCompletedLectures();
    current.add(lectureId);
    await AsyncStorage.setItem(
      KEYS.COMPLETED_LECTURES,
      JSON.stringify(Array.from(current)),
    );
  } catch {
    // silently fail — non-critical
  }
}

export async function markLectureIncomplete(lectureId: string): Promise<void> {
  try {
    const current = await getCompletedLectures();
    current.delete(lectureId);
    await AsyncStorage.setItem(
      KEYS.COMPLETED_LECTURES,
      JSON.stringify(Array.from(current)),
    );
  } catch {}
}

// ─── Downloaded Lectures ──────────────────────────────────────────────────────

export async function getDownloadedLectures(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DOWNLOADED_LECTURES);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export async function toggleDownload(lectureId: string): Promise<boolean> {
  try {
    const current = await getDownloadedLectures();
    if (current.has(lectureId)) {
      current.delete(lectureId);
      await AsyncStorage.setItem(
        KEYS.DOWNLOADED_LECTURES,
        JSON.stringify(Array.from(current)),
      );
      return false;
    } else {
      current.add(lectureId);
      await AsyncStorage.setItem(
        KEYS.DOWNLOADED_LECTURES,
        JSON.stringify(Array.from(current)),
      );
      return true;
    }
  } catch {
    return false;
  }
}

// ─── Last Opened Class ────────────────────────────────────────────────────────

export async function getLastOpenedClasses(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_OPENED_CLASS);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

export async function recordClassOpened(classId: string): Promise<void> {
  try {
    const current = await getLastOpenedClasses();
    current[classId] = new Date().toISOString();
    await AsyncStorage.setItem(KEYS.LAST_OPENED_CLASS, JSON.stringify(current));
  } catch {}
}
