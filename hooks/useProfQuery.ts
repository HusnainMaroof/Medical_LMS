// ============================================================
// hooks/useProfessorQuery.ts
// TanStack Query hooks for all professor operations
//
// Pattern:
//   Queries  → useQuery  (reads, cached, staleTime: 2min default)
//   Mutations→ useMutation + onSuccess invalidates affected queries
//
// Professor has NO offline support — write-heavy, needs server.
// No MMKV fallback, no placeholderData from local store.
//
// Cache invalidation strategy:
//   - Dashboard is invalidated by almost every mutation (it aggregates)
//   - Batch mutations invalidate batches list + dashboard
//   - Subject/topic/lecture mutations invalidate their parent
//   - Enrollment mutations invalidate enrollments + dashboard
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  CreateStudentInput,
  UpdateStudentInput,
  CreateBatchInput,
  UpdateBatchInput,
  CreateSubjectInput,
  UpdateSubjectInput,
  CreateTopicInput,
  UpdateTopicInput,
  CreateLectureInput,
  UpdateLectureInput,
  CreateLectureContentInput,
  UpdateLectureContentInput,
  UpdateEnrollmentInput,
} from "../type/professor.type";
import {
  getProfessorDashboardApi,
  createStudentApi,
  getProfessorStudentsApi,
  updateStudentApi,
  deleteStudentApi,
  getProfessorEnrollmentsApi,
  updateEnrollmentApi,
  createBatchApi,
  getProfessorBatchesApi,
  getProfessorBatchDetailApi,
  updateBatchApi,
  deleteBatchApi,
  createSubjectApi,
  getProfessorSubjectDetailApi,
  updateSubjectApi,
  deleteSubjectApi,
  createTopicApi,
  getProfessorTopicDetailApi,
  updateTopicApi,
  deleteTopicApi,
  createLectureApi,
  getProfessorLectureDetailApi,
  updateLectureApi,
  deleteLectureApi,
  createLectureContentApi,
  updateLectureContentApi,
  deleteLectureContentApi,
} from "../apis/professor.apis";

// ──────────────────────────────────────────────
// Query key factory — stable, typed, colocated
// ──────────────────────────────────────────────
export const professorKeys = {
  all:           ()              => ["professor"]                          as const,
  dashboard:     ()              => ["professor", "dashboard"]             as const,
  students:      ()              => ["professor", "students"]              as const,
  enrollments:   ()              => ["professor", "enrollments"]           as const,
  batches:       ()              => ["professor", "batches"]               as const,
  batchDetail:   (id: string)    => ["professor", "batch", id]             as const,
  subjectDetail: (id: string)    => ["professor", "subject", id]           as const,
  topicDetail:   (id: string)    => ["professor", "topic", id]             as const,
  lectureDetail: (id: string)    => ["professor", "lecture", id]           as const,
};

// ──────────────────────────────────────────────
// Dashboard
// staleTime: 2min (matches backend Redis TTL)
// ──────────────────────────────────────────────
export const useProfessorDashboard = () => {
  return useQuery({
    queryKey: professorKeys.dashboard(),
    queryFn: getProfessorDashboardApi,
    staleTime: 2 * 60 * 1000,
  });
};

// ──────────────────────────────────────────────
// Students
// ──────────────────────────────────────────────
export const useProfessorStudents = () => {
  return useQuery({
    queryKey: professorKeys.students(),
    queryFn: getProfessorStudentsApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useCreateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentInput) => createStudentApi(input),
    onSuccess: () => {
      // New student → dashboard stats change + student list changes
      qc.invalidateQueries({ queryKey: professorKeys.students() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
      qc.invalidateQueries({ queryKey: professorKeys.enrollments() });
    },
  });
};

export const useUpdateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, input }: { studentId: string; input: UpdateStudentInput }) =>
      updateStudentApi(studentId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: professorKeys.students() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

export const useDeleteStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) => deleteStudentApi(studentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: professorKeys.students() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
      qc.invalidateQueries({ queryKey: professorKeys.enrollments() });
    },
  });
};

// ──────────────────────────────────────────────
// Enrollments
// ──────────────────────────────────────────────
export const useProfessorEnrollments = () => {
  return useQuery({
    queryKey: professorKeys.enrollments(),
    queryFn: getProfessorEnrollmentsApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useUpdateEnrollment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      enrollmentId,
      input,
    }: {
      enrollmentId: string;
      input: UpdateEnrollmentInput;
    }) => updateEnrollmentApi(enrollmentId, input),
    onSuccess: () => {
      // Payment status changed → invalidate enrollments + dashboard
      // Backend also calls invalidateUserProfile(studentId) in Redis
      // → student picks up new paymentStatus on next token refresh (max 15min)
      qc.invalidateQueries({ queryKey: professorKeys.enrollments() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

// ──────────────────────────────────────────────
// Batches
// ──────────────────────────────────────────────
export const useProfessorBatches = () => {
  return useQuery({
    queryKey: professorKeys.batches(),
    queryFn: getProfessorBatchesApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useProfessorBatchDetail = (batchId: string) => {
  return useQuery({
    queryKey: professorKeys.batchDetail(batchId),
    queryFn: () => getProfessorBatchDetailApi(batchId),
    staleTime: 2 * 60 * 1000,
    enabled: !!batchId,
  });
};

export const useCreateBatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBatchInput) => createBatchApi(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

export const useUpdateBatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, input }: { batchId: string; input: UpdateBatchInput }) =>
      updateBatchApi(batchId, input),
    onSuccess: (_data, { batchId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.batchDetail(batchId) });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

export const useDeleteBatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (batchId: string) => deleteBatchApi(batchId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
      qc.invalidateQueries({ queryKey: professorKeys.enrollments() });
    },
  });
};

// ──────────────────────────────────────────────
// Subjects
// ──────────────────────────────────────────────
export const useProfessorSubjectDetail = (subjectId: string) => {
  return useQuery({
    queryKey: professorKeys.subjectDetail(subjectId),
    queryFn: () => getProfessorSubjectDetailApi(subjectId),
    staleTime: 2 * 60 * 1000,
    enabled: !!subjectId,
  });
};

export const useCreateSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, input }: { batchId: string; input: CreateSubjectInput }) =>
      createSubjectApi(batchId, input),
    onSuccess: (_data, { batchId }) => {
      // Subject added to a batch → invalidate that batch detail
      qc.invalidateQueries({ queryKey: professorKeys.batchDetail(batchId) });
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

export const useUpdateSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ subjectId, input }: { subjectId: string; input: UpdateSubjectInput }) =>
      updateSubjectApi(subjectId, input),
    onSuccess: (_data, { subjectId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.subjectDetail(subjectId) });
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
    },
  });
};

export const useDeleteSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (subjectId: string) => deleteSubjectApi(subjectId),
    onSuccess: () => {
      // We don't know which batchId it belonged to without extra state,
      // so invalidate all batches to keep UI consistent
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

// ──────────────────────────────────────────────
// Topics
// ──────────────────────────────────────────────
export const useProfessorTopicDetail = (topicId: string) => {
  return useQuery({
    queryKey: professorKeys.topicDetail(topicId),
    queryFn: () => getProfessorTopicDetailApi(topicId),
    staleTime: 2 * 60 * 1000,
    enabled: !!topicId,
  });
};

export const useCreateTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ subjectId, input }: { subjectId: string; input: CreateTopicInput }) =>
      createTopicApi(subjectId, input),
    onSuccess: (_data, { subjectId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.subjectDetail(subjectId) });
    },
  });
};

export const useUpdateTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ topicId, input }: { topicId: string; input: UpdateTopicInput }) =>
      updateTopicApi(topicId, input),
    onSuccess: (_data, { topicId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.topicDetail(topicId) });
    },
  });
};

export const useDeleteTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (topicId: string) => deleteTopicApi(topicId),
    onSuccess: () => {
      // Invalidate all subjects — we don't track which subject it belonged to here
      qc.invalidateQueries({ queryKey: ["professor", "subject"] });
    },
  });
};

// ──────────────────────────────────────────────
// Lectures
// ──────────────────────────────────────────────
export const useProfessorLectureDetail = (lectureId: string) => {
  return useQuery({
    queryKey: professorKeys.lectureDetail(lectureId),
    queryFn: () => getProfessorLectureDetailApi(lectureId),
    staleTime: 2 * 60 * 1000,
    enabled: !!lectureId,
  });
};

export const useCreateLecture = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ topicId, input }: { topicId: string; input: CreateLectureInput }) =>
      createLectureApi(topicId, input),
    onSuccess: (_data, { topicId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.topicDetail(topicId) });
    },
  });
};

export const useUpdateLecture = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lectureId, input }: { lectureId: string; input: UpdateLectureInput }) =>
      updateLectureApi(lectureId, input),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.lectureDetail(lectureId) });
    },
  });
};

export const useDeleteLecture = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lectureId: string) => deleteLectureApi(lectureId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["professor", "topic"] });
    },
  });
};

// ──────────────────────────────────────────────
// Lecture Content
// ──────────────────────────────────────────────
export const useCreateLectureContent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      lectureId,
      input,
    }: {
      lectureId: string;
      input: CreateLectureContentInput;
    }) => createLectureContentApi(lectureId, input),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.lectureDetail(lectureId) });
    },
  });
};

export const useUpdateLectureContent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contentId,
      lectureId,
      input,
    }: {
      contentId: string;
      lectureId: string;
      input: UpdateLectureContentInput;
    }) => updateLectureContentApi(contentId, input),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.lectureDetail(lectureId) });
    },
  });
};

export const useDeleteLectureContent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contentId,
      lectureId,
    }: {
      contentId: string;
      lectureId: string;
    }) => deleteLectureContentApi(contentId),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.lectureDetail(lectureId) });
    },
  });
};