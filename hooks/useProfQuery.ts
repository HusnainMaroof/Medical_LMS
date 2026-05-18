// ============================================================
// hooks/useProfQuery.ts
// TanStack Query hooks for all professor operations.
// Professor has NO offline support — no MMKV, no placeholderData.
//
// Fixes:
//   useDeleteSubject  — now takes { subjectId, batchId } so it can
//                       invalidate the specific batchDetail cache entry
//   useDeleteTopic    — now takes { topicId, subjectId } so it can
//                       invalidate the specific subjectDetail entry
//   useDeleteLecture  — now takes { lectureId, topicId } so it can
//                       invalidate the specific topicDetail entry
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

// ── Query key factory ─────────────────────────────────────────
export const professorKeys = {
  all: () => ["professor"] as const,
  dashboard: () => ["professor", "dashboard"] as const,
  students: () => ["professor", "students"] as const,
  enrollments: () => ["professor", "enrollments"] as const,
  batches: () => ["professor", "batches"] as const,
  batchDetail: (id: string) => ["professor", "batch", id] as const,
  subjectDetail: (id: string) => ["professor", "subject", id] as const,
  topicDetail: (id: string) => ["professor", "topic", id] as const,
  lectureDetail: (id: string) => ["professor", "lecture", id] as const,
};

// ── Dashboard ─────────────────────────────────────────────────
export const useProfessorDashboard = () =>
  useQuery({
    queryKey: professorKeys.dashboard(),
    queryFn: getProfessorDashboardApi,
    staleTime: 2 * 60 * 1000,
  });

// ── Students ──────────────────────────────────────────────────
export const useProfessorStudents = () =>
  useQuery({
    queryKey: professorKeys.students(),
    queryFn: getProfessorStudentsApi,
    staleTime: 2 * 60 * 1000,
  });

export const useCreateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentInput) => createStudentApi(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: professorKeys.students() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
      qc.invalidateQueries({ queryKey: professorKeys.enrollments() });
    },
  });
};

export const useUpdateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      input,
    }: {
      studentId: string;
      input: UpdateStudentInput;
    }) => updateStudentApi(studentId, input),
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

// ── Enrollments ───────────────────────────────────────────────
export const useProfessorEnrollments = () =>
  useQuery({
    queryKey: professorKeys.enrollments(),
    queryFn: getProfessorEnrollmentsApi,
    staleTime: 2 * 60 * 1000,
  });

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
      qc.invalidateQueries({ queryKey: professorKeys.enrollments() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
      qc.invalidateQueries({ queryKey: professorKeys.students() });
    },
  });
};

// ── Batches ───────────────────────────────────────────────────
export const useProfessorBatches = () =>
  useQuery({
    queryKey: professorKeys.batches(),
    queryFn: getProfessorBatchesApi,
    staleTime: 2 * 60 * 1000,
  });

export const useProfessorBatchDetail = (batchId: string) =>
  useQuery({
    queryKey: professorKeys.batchDetail(batchId),
    queryFn: () => getProfessorBatchDetailApi(batchId),
    staleTime: 2 * 60 * 1000,
    enabled: !!batchId,
  });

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
    mutationFn: ({
      batchId,
      input,
    }: {
      batchId: string;
      input: UpdateBatchInput;
    }) => updateBatchApi(batchId, input),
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

// ── Subjects ──────────────────────────────────────────────────
export const useProfessorSubjectDetail = (subjectId: string) =>
  useQuery({
    queryKey: professorKeys.subjectDetail(subjectId),
    queryFn: () => getProfessorSubjectDetailApi(subjectId),
    staleTime: 2 * 60 * 1000,
    enabled: !!subjectId,
  });

export const useCreateSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      batchId,
      input,
    }: {
      batchId: string;
      input: CreateSubjectInput;
    }) => createSubjectApi(batchId, input),
    onSuccess: (_data, { batchId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.batchDetail(batchId) });
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

export const useUpdateSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      subjectId,
      input,
    }: {
      subjectId: string;
      input: UpdateSubjectInput;
    }) => updateSubjectApi(subjectId, input),
    onSuccess: (_data, { subjectId }) => {
      qc.invalidateQueries({
        queryKey: professorKeys.subjectDetail(subjectId),
      });
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
    },
  });
};

// FIX: was passing (subjectId: string) → couldn't invalidate batchDetail.
// Now passes { subjectId, batchId } so batchDetail cache is busted
// immediately — batch screen no longer shows deleted subject.
export const useDeleteSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ subjectId }: { subjectId: string; batchId: string }) =>
      deleteSubjectApi(subjectId),
    onSuccess: (_data, { batchId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.batchDetail(batchId) });
      qc.invalidateQueries({ queryKey: professorKeys.batches() });
      qc.invalidateQueries({ queryKey: professorKeys.dashboard() });
    },
  });
};

// ── Topics ────────────────────────────────────────────────────
export const useProfessorTopicDetail = (topicId: string) =>
  useQuery({
    queryKey: professorKeys.topicDetail(topicId),
    queryFn: () => getProfessorTopicDetailApi(topicId),
    staleTime: 2 * 60 * 1000,
    enabled: !!topicId,
  });

export const useCreateTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      subjectId,
      input,
    }: {
      subjectId: string;
      input: CreateTopicInput;
    }) => createTopicApi(subjectId, input),
    onSuccess: (_data, { subjectId }) => {
      qc.invalidateQueries({
        queryKey: professorKeys.subjectDetail(subjectId),
      });
    },
  });
};

export const useUpdateTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      topicId,
      input,
    }: {
      topicId: string;
      input: UpdateTopicInput;
    }) => updateTopicApi(topicId, input),
    onSuccess: (_data, { topicId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.topicDetail(topicId) });
    },
  });
};

// FIX: was passing (topicId: string) → invalidated ALL subjects with a
// broad key match. Now passes { topicId, subjectId } so only the
// specific subjectDetail entry is busted.
export const useDeleteTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ topicId }: { topicId: string; subjectId: string }) =>
      deleteTopicApi(topicId),
    onSuccess: (_data, { subjectId }) => {
      qc.invalidateQueries({
        queryKey: professorKeys.subjectDetail(subjectId),
      });
    },
  });
};

// ── Lectures ──────────────────────────────────────────────────
export const useProfessorLectureDetail = (lectureId: string) =>
  useQuery({
    queryKey: professorKeys.lectureDetail(lectureId),
    queryFn: () => getProfessorLectureDetailApi(lectureId),
    staleTime: 2 * 60 * 1000,
    enabled: !!lectureId,
  });

export const useCreateLecture = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      topicId,
      input,
    }: {
      topicId: string;
      input: CreateLectureInput;
    }) => createLectureApi(topicId, input),
    onSuccess: (_data, { topicId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.topicDetail(topicId) });
    },
  });
};

export const useUpdateLecture = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      lectureId,
      input,
    }: {
      lectureId: string;
      input: UpdateLectureInput;
    }) => updateLectureApi(lectureId, input),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({
        queryKey: professorKeys.lectureDetail(lectureId),
      });
    },
  });
};

// FIX: was passing (lectureId: string) → invalidated ALL topics with a
// broad key match. Now passes { lectureId, topicId } so only the
// specific topicDetail entry is busted.
export const useDeleteLecture = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lectureId }: { lectureId: string; topicId: string }) =>
      deleteLectureApi(lectureId),
    onSuccess: (_data, { topicId }) => {
      qc.invalidateQueries({ queryKey: professorKeys.topicDetail(topicId) });
    },
  });
};

// ── Lecture Content ───────────────────────────────────────────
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
      qc.invalidateQueries({
        queryKey: professorKeys.lectureDetail(lectureId),
      });
    },
  });
};

export const useUpdateLectureContent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contentId,
      input,
    }: {
      contentId: string;
      lectureId: string;
      input: UpdateLectureContentInput;
    }) => updateLectureContentApi(contentId, input),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({
        queryKey: professorKeys.lectureDetail(lectureId),
      });
    },
  });
};

export const useDeleteLectureContent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ contentId }: { contentId: string; lectureId: string }) =>
      deleteLectureContentApi(contentId),
    onSuccess: (_data, { lectureId }) => {
      qc.invalidateQueries({
        queryKey: professorKeys.lectureDetail(lectureId),
      });
    },
  });
};
