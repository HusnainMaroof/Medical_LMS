/**
 * utils/storage.ts
 *
 * Three MMKV stores:
 *   student-storage  — completed IDs, downloaded IDs, last-opened, download metadata
 *   video-progress   — watch positions (seconds)
 *   download-storage — in-progress download % (transient, cleared on done/cancel)
 *
 * Real file downloads go to:
 *   FileSystem.documentDirectory + "lectures/" + lectureId + ".mp4"
 * This path is app-private sandbox — NEVER appears in phone gallery.
 *
 * expo-file-system v19 (SDK 54) TypeScript fix:
 *   documentDirectory, createDownloadResumable, getInfoAsync, makeDirectoryAsync,
 *   and deleteAsync have been moved to the LEGACY API surface.
 *   Import them from "expo-file-system/legacy" — NOT the default export.
 *   The default export now exposes a new File/Directory class-based API.
 *
 * All MMKV v4 rules:
 *   - createMMKV() factory, never new MMKV()
 *   - Lazy singletons — never instantiated at module parse time
 *   - Synchronous only
 */

import { createMMKV } from "react-native-mmkv";
import type { MMKV } from "react-native-mmkv";
// FIX: import from the legacy sub-path — the main expo-file-system export
// no longer exposes documentDirectory or DownloadResumable at the top level
// in SDK 54 / expo-file-system v19.
import * as FileSystem from "expo-file-system/legacy";

// ─────────────────────────────────────────────────────────────────────────────
// Lazy MMKV singletons
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────────────────────────────────

function readStringSet(storage: MMKV, key: string): Set<string> {
  try {
    const raw = storage.getString(key);
    if (!raw) return new Set<string>();
    return new Set<string>(JSON.parse(raw) as string[]);
  } catch {
    return new Set<string>();
  }
}

function writeStringSet(storage: MMKV, key: string, set: Set<string>): void {
  try {
    storage.set(key, JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MMKV Keys
// ─────────────────────────────────────────────────────────────────────────────

const K = {
  COMPLETED: "completed_lectures",
  DOWNLOADED: "downloaded_lectures", // Set<lectureId>
  DOWNLOAD_META: "download_meta_v2", // Record<lectureId, DownloadedLectureMeta>
  LAST_OPENED: "last_opened_class",
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// File-system helpers
// App-private sandbox — files here are NEVER indexed by media scanners,
// NEVER visible in the phone gallery or Files app.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * App-private path for a downloaded lecture video.
 * documentDirectory is guaranteed non-null on iOS and Android at runtime.
 * The `!` assertion is safe here — if it were null the app couldn't run.
 */
export function getLectureFilePath(lectureId: string): string {
  return `${FileSystem.documentDirectory!}lectures/${lectureId}.mp4`;
}

/** Create the lectures/ directory inside the sandbox if it doesn't exist. */
export async function ensureLectureDir(): Promise<void> {
  const dir = `${FileSystem.documentDirectory!}lectures/`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
}

/** True if the lecture file is present on disk (checks the filesystem). */
export async function isLectureFileCached(lectureId: string): Promise<boolean> {
  try {
    const info = await FileSystem.getInfoAsync(getLectureFilePath(lectureId));
    return info.exists;
  } catch {
    return false;
  }
}

/** Delete the physical file for a downloaded lecture. */
export async function deleteLectureFile(lectureId: string): Promise<void> {
  try {
    const path = getLectureFilePath(lectureId);
    const info = await FileSystem.getInfoAsync(path);
    if (info.exists) {
      await FileSystem.deleteAsync(path, { idempotent: true });
    }
  } catch {
    /* ignore */
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Completed lectures
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// Downloaded lectures (tracks lectureIds with completed file downloads)
// ─────────────────────────────────────────────────────────────────────────────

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

/** Call AFTER the file is fully written to disk. */
export function markDownloaded(lectureId: string): void {
  const s = readStringSet(getStudentStorage(), K.DOWNLOADED);
  s.add(lectureId);
  writeStringSet(getStudentStorage(), K.DOWNLOADED, s);
}

export function markNotDownloaded(lectureId: string): void {
  const s = readStringSet(getStudentStorage(), K.DOWNLOADED);
  s.delete(lectureId);
  writeStringSet(getStudentStorage(), K.DOWNLOADED, s);
}

// ─────────────────────────────────────────────────────────────────────────────
// Download metadata — display info for the downloads screen
// Stored in MMKV so downloads/index.tsx can render without an API call
// ─────────────────────────────────────────────────────────────────────────────

export interface DownloadedLectureMeta {
  lectureId: string;
  title: string;
  topicName: string;
  subjectName: string;
  batchName: string;
  downloadedAt: string; // ISO string
  filePath: string; // absolute file:// URI — feed directly to VideoPlayer
}

export function saveDownloadMetadata(meta: DownloadedLectureMeta): void {
  try {
    const storage = getStudentStorage();
    const raw = storage.getString(K.DOWNLOAD_META);
    const all: Record<string, DownloadedLectureMeta> = raw
      ? (JSON.parse(raw) as Record<string, DownloadedLectureMeta>)
      : {};
    all[meta.lectureId] = meta;
    storage.set(K.DOWNLOAD_META, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

export function getDownloadedLecturesMeta(): DownloadedLectureMeta[] {
  try {
    const storage = getStudentStorage();
    const raw = storage.getString(K.DOWNLOAD_META);
    if (!raw) return [];
    const all = JSON.parse(raw) as Record<string, DownloadedLectureMeta>;
    return Object.values(all).sort(
      (a, b) =>
        new Date(b.downloadedAt).getTime() - new Date(a.downloadedAt).getTime(),
    );
  } catch {
    return [];
  }
}

export function getDownloadMetaById(
  lectureId: string,
): DownloadedLectureMeta | null {
  try {
    const storage = getStudentStorage();
    const raw = storage.getString(K.DOWNLOAD_META);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, DownloadedLectureMeta>;
    return all[lectureId] ?? null;
  } catch {
    return null;
  }
}

export function removeDownloadMetadata(lectureId: string): void {
  try {
    const storage = getStudentStorage();
    const raw = storage.getString(K.DOWNLOAD_META);
    if (!raw) return;
    const all: Record<string, DownloadedLectureMeta> = JSON.parse(raw);
    delete all[lectureId];
    storage.set(K.DOWNLOAD_META, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Download progress (0-100) — transient, wiped on complete or cancel
// ─────────────────────────────────────────────────────────────────────────────

export function getDownloadProgress(lectureId: string): number {
  try {
    const raw = getDownloadStorage().getString(`progress:${lectureId}`);
    return raw ? parseFloat(raw) : 0;
  } catch {
    return 0;
  }
}

export function setDownloadProgress(lectureId: string, percent: number): void {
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

// ─────────────────────────────────────────────────────────────────────────────
// Real file download via expo-file-system/legacy
//
// Files land in FileSystem.documentDirectory/lectures/<id>.mp4
// This directory is:
//   iOS  — app sandbox (~/Documents/lectures/) — excluded from iCloud by default
//   Android — app-internal storage (/data/data/<pkg>/files/lectures/)
// In both cases: NOT visible in gallery, NOT accessible to other apps.
// ─────────────────────────────────────────────────────────────────────────────

export interface StartDownloadParams {
  lectureId: string;
  videoUrl: string;
  meta: Omit<DownloadedLectureMeta, "filePath" | "downloadedAt">;
  onProgress: (percent: number) => void;
  onDone: (filePath: string) => void;
  onError: (err: string) => void;
}

/**
 * Module-level map of active DownloadResumable instances.
 * Stored here so cancelLectureDownload() works even if the calling
 * component has unmounted.
 */
const _activeDownloads: Record<string, FileSystem.DownloadResumable | null> =
  {};

export async function startLectureDownload({
  lectureId,
  videoUrl,
  meta,
  onProgress,
  onDone,
  onError,
}: StartDownloadParams): Promise<void> {
  try {
    await ensureLectureDir();
    const filePath = getLectureFilePath(lectureId);

    // Cancel any in-progress download for this lecture before starting fresh
    await cancelLectureDownload(lectureId);

    const resumable = FileSystem.createDownloadResumable(
      videoUrl,
      filePath,
      {},
      (progress) => {
        const { totalBytesWritten, totalBytesExpectedToWrite } = progress;
        if (totalBytesExpectedToWrite > 0) {
          const percent = Math.round(
            (totalBytesWritten / totalBytesExpectedToWrite) * 100,
          );
          setDownloadProgress(lectureId, percent);
          onProgress(percent);
        }
      },
    );

    _activeDownloads[lectureId] = resumable;
    const result = await resumable.downloadAsync();
    _activeDownloads[lectureId] = null;

    if (!result?.uri) {
      clearDownloadProgress(lectureId);
      onError("Download failed — server returned no URI");
      return;
    }

    // ── Success ────────────────────────────────────────────────────────────
    markDownloaded(lectureId);
    saveDownloadMetadata({
      ...meta,
      filePath: result.uri,
      downloadedAt: new Date().toISOString(),
    });
    clearDownloadProgress(lectureId);
    onDone(result.uri);
  } catch (err: unknown) {
    _activeDownloads[lectureId] = null;
    clearDownloadProgress(lectureId);
    const msg =
      err instanceof Error ? err.message : "Download failed unexpectedly";
    // A user-initiated cancel throws with "cancelled" in the message — ignore it
    if (!msg.toLowerCase().includes("cancel")) {
      onError(msg);
    }
  }
}

export async function cancelLectureDownload(lectureId: string): Promise<void> {
  try {
    const existing = _activeDownloads[lectureId];
    if (existing) {
      await existing.cancelAsync();
      _activeDownloads[lectureId] = null;
    }
  } catch {
    /* ignore */
  }
  clearDownloadProgress(lectureId);
}

/** Full cleanup: cancel + delete file + wipe MMKV entries */
export async function deleteLectureDownload(lectureId: string): Promise<void> {
  await cancelLectureDownload(lectureId);
  await deleteLectureFile(lectureId);
  markNotDownloaded(lectureId);
  removeDownloadMetadata(lectureId);
}

// ─────────────────────────────────────────────────────────────────────────────
// Last opened class (for dashboard recents)
// ─────────────────────────────────────────────────────────────────────────────

export function recordClassOpened(classId: string): void {
  try {
    const s = getStudentStorage();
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

// ─────────────────────────────────────────────────────────────────────────────
// Video progress (watch position in seconds)
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard counts
// ─────────────────────────────────────────────────────────────────────────────

export function getCompletedCount(): number {
  return getCompletedLectures().size;
}

export function getDownloadedCount(): number {
  return getDownloadedLectures().size;
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGOUT — wipe all three storages
// Called BEFORE clearAuth() in the profile screen.
// Does NOT touch deviceId / tokens — clearAuth() handles those.
// ─────────────────────────────────────────────────────────────────────────────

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
