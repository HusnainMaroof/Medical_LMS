// ============================================================
// store/student.store.ts
// FIXED: types updated to match corrected student.type.ts
//
// MMKV v4 rules:
//   - createMMKV() factory, never new MMKV()
//   - Lazy singleton — never instantiated at module parse time
//   - 100% synchronous reads/writes
//   - .remove() not .delete()
//
// Strategy:
//   - Static keys (dashboard/batches/profile) mirrored in Zustand
//     memory for instant React reads
//   - Dynamic keys (batch/:id, topic/:id, lecture/:id) MMKV only
//   - All data written to MMKV on every successful API call
//   - On network failure, MMKV returned as fallback
// ============================================================

import { create } from "zustand";
import { createMMKV } from "react-native-mmkv";
import type { MMKV } from "react-native-mmkv";
import type {
  StudentDashboard,
  StudentBatchListData,
  BatchDetail,
  TopicDetail,
  LectureDetail,
  StudentProfileFull,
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
  batch:     (id: string) => `student:batch:${id}`,
  topic:     (id: string) => `student:topic:${id}`,
  lecture:   (id: string) => `student:lecture:${id}`,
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
    /* ignore — DB is source of truth */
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
  batches:   StudentBatchListData | null;
  profile:   StudentProfileFull | null;

  // Setters — persist to MMKV + update memory
  setDashboard:    (data: StudentDashboard)    => void;
  setBatches:      (data: StudentBatchListData) => void;
  setProfile:      (data: StudentProfileFull)   => void;
  setBatchDetail:  (batchId: string,   data: BatchDetail)   => void;
  setTopicDetail:  (topicId: string,   data: TopicDetail)   => void;
  setLectureDetail:(lectureId: string, data: LectureDetail) => void;

  // Getters — read MMKV (offline fallback)
  getDashboard:    ()              => StudentDashboard | null;
  getBatches:      ()              => StudentBatchListData | null;
  getProfile:      ()              => StudentProfileFull | null;
  getBatchDetail:  (batchId: string)   => BatchDetail | null;
  getTopicDetail:  (topicId: string)   => TopicDetail | null;
  getLectureDetail:(lectureId: string) => LectureDetail | null;

  // Wipe all student data on logout
  wipe: () => void;
}

// ──────────────────────────────────────────────
// Store
// ──────────────────────────────────────────────
export const useStudentStore = create<StudentStore>((set) => ({
  // Hydrate from MMKV synchronously on store creation
  dashboard: sGet<StudentDashboard>(K.DASHBOARD),
  batches:   sGet<StudentBatchListData>(K.BATCHES),
  profile:   sGet<StudentProfileFull>(K.PROFILE),

  // ─── Setters ──────────────────────────────────────────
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
  // Dynamic keys — MMKV only (too many IDs to mirror in memory)
  setBatchDetail:   (batchId, data)   => sSet(K.batch(batchId), data),
  setTopicDetail:   (topicId, data)   => sSet(K.topic(topicId), data),
  setLectureDetail: (lectureId, data) => sSet(K.lecture(lectureId), data),

  // ─── Getters (read MMKV directly) ─────────────────────
  getDashboard:    ()          => sGet<StudentDashboard>(K.DASHBOARD),
  getBatches:      ()          => sGet<StudentBatchListData>(K.BATCHES),
  getProfile:      ()          => sGet<StudentProfileFull>(K.PROFILE),
  getBatchDetail:  (batchId)   => sGet<BatchDetail>(K.batch(batchId)),
  getTopicDetail:  (topicId)   => sGet<TopicDetail>(K.topic(topicId)),
  getLectureDetail:(lectureId) => sGet<LectureDetail>(K.lecture(lectureId)),

  // ─── Wipe ─────────────────────────────────────────────
  wipe: () => {
    sRemove(K.DASHBOARD);
    sRemove(K.BATCHES);
    sRemove(K.PROFILE);
    try {
      getStudentStorage().clearAll();
    } catch {
      /* ignore */
    }
    set({ dashboard: null, batches: null, profile: null });
  },
}));