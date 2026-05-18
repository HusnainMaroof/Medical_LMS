// ============================================================
// hooks/useStudentQuery.ts
// FIXED: types aligned with corrected student.type.ts
//
// Offline pattern:
//   1. placeholderData  → MMKV read (instant, even offline)
//   2. queryFn runs     → API call
//   3. Success          → persist to MMKV → cache updated
//   4. Failure offline  → MMKV fallback, no error UI
//   5. retry: 0 offline → no pointless retries
//
// staleTime matches backend Redis TTLs
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getStudentDashboardApi,
  getStudentBatchesApi,
  getStudentBatchDetailApi,
  getStudentTopicDetailApi,
  getStudentLectureDetailApi,
  getStudentProfileApi,
  changeStudentPasswordApi,
} from "../apis/student.apis";
import { useStudentStore } from "../store/student.store";
import { useIsOnline } from "./useNetworkQ";

// ──────────────────────────────────────────────
// Query key factory
// ──────────────────────────────────────────────
export const studentKeys = {
  all: () => ["student"] as const,
  dashboard: () => ["student", "dashboard"] as const,
  batches: () => ["student", "batches"] as const,
  batch: (id: string) => ["student", "batch", id] as const,
  topic: (id: string) => ["student", "topic", id] as const,
  lecture: (id: string) => ["student", "lecture", id] as const,
  profile: () => ["student", "profile"] as const,
};

// ──────────────────────────────────────────────
// Dashboard — staleTime 2 min (matches Redis TTL)
// ──────────────────────────────────────────────
export const useStudentDashboard = () => {
  const store = useStudentStore();
  const isOnline = useIsOnline();

  return useQuery({
    queryKey: studentKeys.dashboard(),
    queryFn: async () => {
      try {
        const data = await getStudentDashboardApi();
        store.setDashboard(data);
        return data;
      } catch {
        const cached = store.getDashboard();
        if (cached) return cached;
        throw new Error("No cached dashboard available offline.");
      }
    },
    placeholderData: store.getDashboard() ?? undefined,
    staleTime: 2 * 60 * 1000,
    retry: isOnline ? 2 : 0,
  });
};

// ──────────────────────────────────────────────
// Batches — staleTime 5 min
// ──────────────────────────────────────────────
export const useStudentBatches = () => {
  const store = useStudentStore();
  const isOnline = useIsOnline();

  return useQuery({
    queryKey: studentKeys.batches(),
    queryFn: async () => {
      try {
        const data = await getStudentBatchesApi();
        store.setBatches(data);
        return data;
      } catch {
        const cached = store.getBatches();
        if (cached) return cached;
        throw new Error("No cached batches available offline.");
      }
    },
    placeholderData: store.getBatches() ?? undefined,
    staleTime: 5 * 60 * 1000,
    retry: isOnline ? 2 : 0,
  });
};

// ──────────────────────────────────────────────
// Batch detail — staleTime 10 min
// ──────────────────────────────────────────────
export const useStudentBatchDetail = (batchId: string) => {
  const store = useStudentStore();
  const isOnline = useIsOnline();

  return useQuery({
    queryKey: studentKeys.batch(batchId),
    queryFn: async () => {
      try {
        const data = await getStudentBatchDetailApi(batchId);
        store.setBatchDetail(batchId, data);
        return data;
      } catch {
        const cached = store.getBatchDetail(batchId);
        if (cached) return cached;
        throw new Error("No cached batch data available offline.");
      }
    },
    placeholderData: store.getBatchDetail(batchId) ?? undefined,
    staleTime: 10 * 60 * 1000,
    retry: isOnline ? 2 : 0,
    enabled: !!batchId,
  });
};

// ──────────────────────────────────────────────
// Topic detail — staleTime 10 min
// ──────────────────────────────────────────────
export const useStudentTopicDetail = (topicId: string) => {
  const store = useStudentStore();
  const isOnline = useIsOnline();

  return useQuery({
    queryKey: studentKeys.topic(topicId),
    queryFn: async () => {
      try {
        const data = await getStudentTopicDetailApi(topicId);
        store.setTopicDetail(topicId, data);
        return data;
      } catch {
        const cached = store.getTopicDetail(topicId);
        if (cached) return cached;
        throw new Error("No cached topic data available offline.");
      }
    },
    placeholderData: store.getTopicDetail(topicId) ?? undefined,
    staleTime: 10 * 60 * 1000,
    retry: isOnline ? 2 : 0,
    enabled: !!topicId,
  });
};

// ──────────────────────────────────────────────
// Lecture detail — staleTime 10 min
// ──────────────────────────────────────────────
export const useStudentLectureDetail = (lectureId: string) => {
  const store = useStudentStore();
  const isOnline = useIsOnline();

  return useQuery({
    queryKey: studentKeys.lecture(lectureId),
    queryFn: async () => {
      try {
        const data = await getStudentLectureDetailApi(lectureId);
        store.setLectureDetail(lectureId, data);
        return data;
      } catch {
        const cached = store.getLectureDetail(lectureId);
        if (cached) return cached;
        throw new Error("No cached lecture data available offline.");
      }
    },
    placeholderData: store.getLectureDetail(lectureId) ?? undefined,
    staleTime: 10 * 60 * 1000,
    retry: isOnline ? 2 : 0,
    enabled: !!lectureId,
  });
};

// ──────────────────────────────────────────────
// Profile — staleTime 5 min
// ──────────────────────────────────────────────
export const useStudentProfile = () => {
  const store = useStudentStore();
  const isOnline = useIsOnline();

  return useQuery({
    queryKey: studentKeys.profile(),
    queryFn: async () => {
      try {
        const data = await getStudentProfileApi();
        store.setProfile(data);
        return data;
      } catch {
        const cached = store.getProfile();
        if (cached) return cached;
        throw new Error("No cached profile available offline.");
      }
    },
    placeholderData: store.getProfile() ?? undefined,
    staleTime: 5 * 60 * 1000,
    retry: isOnline ? 2 : 0,
  });
};

// ──────────────────────────────────────────────
// Change password mutation
// ──────────────────────────────────────────────
export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changeStudentPasswordApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.profile() });
    },
  });
};
