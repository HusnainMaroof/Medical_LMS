/**
 * utils/storage.ts
 *
 * FIXED:
 *   - Removed LECTURES mock data import (getTotalDownloadedMB dropped)
 *   - Added clearAllStudentStorage() for clean logout
 *   - All MMKV v4 rules followed: createMMKV(), lazy singleton, sync only
 */

import { createMMKV } from "react-native-mmkv";
import type { MMKV } from "react-native-mmkv";

// ─── Lazy singletons ──────────────────────────────────────────────────────────

let _studentStorage: MMKV | null = null;
let _progressStorage: MMKV | null = null;
let _downloadStorage: MMKV | null = null;

function getStudentStorage(): MMKV {
  if (_studentStorage === null) {
    _studentStorage = createMMKV({ id: "student-storage" });
  }
  return _studentStorage;
}

function getProgressStorage(): MMKV {
  if (_progressStorage === null) {
    _progressStorage = createMMKV({ id: "video-progress" });
  }
  return _progressStorage;
}

function getDownloadStorage(): MMKV {
  if (_downloadStorage === null) {
    _downloadStorage = createMMKV({ id: "download-storage" });
  }
  return _downloadStorage;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function readStringSet(storage: MMKV, key: string): Set<string> {
  try {
    const raw = storage.getString(key);
    if (!raw) return new Set<string>();
    return new Set<string>(JSON.parse(raw) as string[]);
  } catch {
    return new Set<string>();
  }
}

function writeStringSet(
  storage: MMKV,
  key: string,
  set: Set<string>,
): void {
  try {
    storage.set(key, JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

// ─── Keys ─────────────────────────────────────────────────────────────────────

const K = {
  COMPLETED:   "completed_lectures",
  DOWNLOADED:  "downloaded_lectures",
  LAST_OPENED: "last_opened_class",
} as const;

// ─── Completed lectures ───────────────────────────────────────────────────────

export function getCompletedLectures(): Set<string> {
  return readStringSet(getStudentStorage(), K.COMPLETED);
}

export function isLectureCompleted(lectureId: string): boolean {
  try {
    return readStringSet(getStudentStorage(), K.COMPLETED).has(lectureId);
  } catch {
    return false;
  }
}

export function markLectureCompleted(lectureId: string): void {
  const s = readStringSet(getStudentStorage(), K.COMPLETED);
  s.add(lectureId);
  writeStringSet(getStudentStorage(), K.COMPLETED, s);
}

export function markLectureIncomplete(lectureId: string): void {
  const s = readStringSet(getStudentStorage(), K.COMPLETED);
  s.delete(lectureId);
  writeStringSet(getStudentStorage(), K.COMPLETED, s);
}

/** Toggle and return new boolean state */
export function toggleLectureCompleted(lectureId: string): boolean {
  const s = readStringSet(getStudentStorage(), K.COMPLETED);
  if (s.has(lectureId)) {
    s.delete(lectureId);
    writeStringSet(getStudentStorage(), K.COMPLETED, s);
    return false;
  }
  s.add(lectureId);
  writeStringSet(getStudentStorage(), K.COMPLETED, s);
  return true;
}

// ─── Downloaded lectures ──────────────────────────────────────────────────────

export function getDownloadedLectures(): Set<string> {
  return readStringSet(getStudentStorage(), K.DOWNLOADED);
}

export function isLectureDownloaded(lectureId: string): boolean {
  try {
    return readStringSet(getStudentStorage(), K.DOWNLOADED).has(lectureId);
  } catch {
    return false;
  }
}

/** Toggle download state. Returns true if now downloaded. */
export function toggleDownload(lectureId: string): boolean {
  const s = readStringSet(getStudentStorage(), K.DOWNLOADED);
  if (s.has(lectureId)) {
    s.delete(lectureId);
    writeStringSet(getStudentStorage(), K.DOWNLOADED, s);
    return false;
  }
  s.add(lectureId);
  writeStringSet(getStudentStorage(), K.DOWNLOADED, s);
  return true;
}

export function removeDownload(lectureId: string): void {
  const s = readStringSet(getStudentStorage(), K.DOWNLOADED);
  s.delete(lectureId);
  writeStringSet(getStudentStorage(), K.DOWNLOADED, s);
}

// ─── Download progress (0-100) ────────────────────────────────────────────────

export function getDownloadProgress(lectureId: string): number {
  try {
    const raw = getDownloadStorage().getString(`progress:${lectureId}`);
    return raw ? parseFloat(raw) : 0;
  } catch {
    return 0;
  }
}

export function setDownloadProgress(
  lectureId: string,
  percent: number,
): void {
  try {
    getDownloadStorage().set(`progress:${lectureId}`, String(percent));
  } catch {
    /* ignore */
  }
}

export function clearDownloadProgress(lectureId: string): void {
  try {
    getDownloadStorage().remove(`progress:${lectureId}`);
  } catch {
    /* ignore */
  }
}

// ─── Last opened class ────────────────────────────────────────────────────────

export function recordClassOpened(classId: string): void {
  try {
    const s   = getStudentStorage();
    const raw = s.getString(K.LAST_OPENED);
    const rec: Record<string, string> = raw
      ? (JSON.parse(raw) as Record<string, string>)
      : {};
    rec[classId] = new Date().toISOString();
    s.set(K.LAST_OPENED, JSON.stringify(rec));
  } catch {
    /* ignore */
  }
}

export function getLastOpenedClasses(): Record<string, string> {
  try {
    const raw = getStudentStorage().getString(K.LAST_OPENED);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

// ─── Video progress (watch position in seconds) ───────────────────────────────

export function saveVideoProgress(
  lectureId: string,
  positionSeconds: number,
): void {
  try {
    getProgressStorage().set(`pos:${lectureId}`, String(positionSeconds));
  } catch {
    /* ignore */
  }
}

export function getVideoProgress(lectureId: string): number {
  try {
    const raw = getProgressStorage().getString(`pos:${lectureId}`);
    return raw ? parseFloat(raw) : 0;
  } catch {
    return 0;
  }
}

// ─── Completed + Downloaded counts (for dashboard stats) ─────────────────────

export function getCompletedCount(): number {
  return getCompletedLectures().size;
}

export function getDownloadedCount(): number {
  return getDownloadedLectures().size;
}

// ─── LOGOUT — wipe all three storages ────────────────────────────────────────
//
// Called from profile screen before clearAuth().
// Clears:
//   - completed lecture IDs
//   - downloaded lecture IDs
//   - video watch positions
//   - download progress
//   - last opened class timestamps
//
// Does NOT clear auth-store (deviceId, tokens) — that's clearAuth()'s job.

export function clearAllStudentStorage(): void {
  try {
    getStudentStorage().clearAll();
  } catch {
    /* ignore */
  }
  try {
    getProgressStorage().clearAll();
  } catch {
    /* ignore */
  }
  try {
    getDownloadStorage().clearAll();
  } catch {
    /* ignore */
  }
}