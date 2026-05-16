// ============================================================
// store/student.store.ts
// Zustand + MMKV — student offline data cache
//
// MMKV v4 rules followed:
//   - createMMKV() factory, never new MMKV()
//   - MMKV imported as type only
//   - Lazy singleton — never instantiated at module parse time
//   - 100% synchronous
//   - .remove() not .delete()
//
// Strategy:
//   - Static keys (dashboard/batches/profile) mirrored in Zustand
//     memory for instant React reads
//   - Dynamic keys (batch/:id, topic/:id, lecture/:id) stored only
//     in MMKV — too many IDs to mirror in memory
//   - All data written to MMKV on every successful API call
//   - On network failure, MMKV data returned as fallback
// ============================================================

import { create } from "zustand";
import { createMMKV } from "react-native-mmkv";
import type { MMKV } from "react-native-mmkv";
import type {
  StudentDashboard,
  StudentBatchList,
  StudentBatchDetail,
  StudentTopicDetail,
  StudentLectureDetail,
  StudentProfile,
} from "../type/student.type";

// ──────────────────────────────────────────────
// Lazy singleton
// ──────────────────────────────────────────────
let _studentStorage: MMKV | null = null;

function getStudentStorage(): MMKV {
  if (_studentStorage === null) {
    _studentStorage = createMMKV({ id: "student-store" });
  }
  return _studentStorage;
}

// ──────────────────────────────────────────────
// Key constants
// ──────────────────────────────────────────────
const K = {
  DASHBOARD: "student:dashboard",
  BATCHES:   "student:batches",
  PROFILE:   "student:profile",
  batch:   (id: string) => `student:batch:${id}`,
  topic:   (id: string) => `student:topic:${id}`,
  lecture: (id: string) => `student:lecture:${id}`,
} as const;

// ──────────────────────────────────────────────
// Internal helpers — typed, synchronous
// ──────────────────────────────────────────────
function sGet<T>(key: string): T | null {
  try {
    const raw = getStudentStorage().getString(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function sSet<T>(key: string, value: T): void {
  try {
    getStudentStorage().set(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

function sRemove(key: string): void {
  try {
    getStudentStorage().remove(key);
  } catch {
    /* ignore */
  }
}

// ──────────────────────────────────────────────
// Store shape
// ──────────────────────────────────────────────
interface StudentStore {
  // In-memory mirrors (static keys only)
  dashboard: StudentDashboard | null;
  batches:   StudentBatchList | null;
  profile:   StudentProfile | null;

  // Setters — persist to MMKV + update memory state
  setDashboard:   (data: StudentDashboard) => void;
  setBatches:     (data: StudentBatchList) => void;
  setProfile:     (data: StudentProfile) => void;
  setBatchDetail:   (batchId: string,   data: StudentBatchDetail)   => void;
  setTopicDetail:   (topicId: string,   data: StudentTopicDetail)   => void;
  setLectureDetail: (lectureId: string, data: StudentLectureDetail) => void;

  // Getters — read from MMKV directly (offline fallback)
  getDashboard:     () => StudentDashboard | null;
  getBatches:       () => StudentBatchList | null;
  getProfile:       () => StudentProfile | null;
  getBatchDetail:   (batchId: string)   => StudentBatchDetail | null;
  getTopicDetail:   (topicId: string)   => StudentTopicDetail | null;
  getLectureDetail: (lectureId: string) => StudentLectureDetail | null;

  // Wipe all student data on logout
  wipe: () => void;
}

// ──────────────────────────────────────────────
// Store
// ──────────────────────────────────────────────
export const useStudentStore = create<StudentStore>((set) => ({
  // Hydrate from MMKV synchronously on store creation
  dashboard: sGet<StudentDashboard>(K.DASHBOARD),
  batches:   sGet<StudentBatchList>(K.BATCHES),
  profile:   sGet<StudentProfile>(K.PROFILE),

  // ─── Setters ─────────────────────────────────────
  setDashboard: (data) => {
    sSet(K.DASHBOARD, data);
    set({ dashboard: data });
  },

  setBatches: (data) => {
    sSet(K.BATCHES, data);
    set({ batches: data });
  },

  setProfile: (data) => {
    sSet(K.PROFILE, data);
    set({ profile: data });
  },

  // Dynamic keys — MMKV only (not mirrored in Zustand memory)
  setBatchDetail:   (batchId, data)   => sSet(K.batch(batchId), data),
  setTopicDetail:   (topicId, data)   => sSet(K.topic(topicId), data),
  setLectureDetail: (lectureId, data) => sSet(K.lecture(lectureId), data),

  // ─── Getters (read MMKV directly) ────────────────
  getDashboard:     ()         => sGet<StudentDashboard>(K.DASHBOARD),
  getBatches:       ()         => sGet<StudentBatchList>(K.BATCHES),
  getProfile:       ()         => sGet<StudentProfile>(K.PROFILE),
  getBatchDetail:   (batchId)  => sGet<StudentBatchDetail>(K.batch(batchId)),
  getTopicDetail:   (topicId)  => sGet<StudentTopicDetail>(K.topic(topicId)),
  getLectureDetail: (lectureId)=> sGet<StudentLectureDetail>(K.lecture(lectureId)),

  // ─── Wipe ─────────────────────────────────────────
  // Called on logout — clears all student cached data
  wipe: () => {
    sRemove(K.DASHBOARD);
    sRemove(K.BATCHES);
    sRemove(K.PROFILE);
    // clearAll handles all dynamic batch/topic/lecture keys
    try {
      getStudentStorage().clearAll();
    } catch {
      /* ignore */
    }
    set({ dashboard: null, batches: null, profile: null });
  },
}));