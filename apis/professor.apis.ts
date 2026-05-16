// ============================================================
// apis/professor.apis.ts
//
// CRITICAL: Every backend response is { success: boolean, data: T }
// Every function unwraps data.data before returning.
// Consumers receive the inner type directly — no wrapper leaking out.
// ============================================================

import api from "./client";
import type { MessageResponse } from "../type/auth.type";
import type {
  ApiResponse,
  ProfessorDashboard,
  ProfessorStudentList,
  ProfessorStudent,
  EnrollmentList,
  Enrollment,
  BatchList,
  BatchDetail,
  SubjectDetail,
  TopicDetail,
  LectureDetail,
  LectureContent,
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

// ──────────────────────────────────────────────
// Dashboard
// GET /api/professor/dashboard
// Response: { success, data: ProfessorDashboard }
// ──────────────────────────────────────────────
export const getProfessorDashboardApi =
  async (): Promise<ProfessorDashboard> => {
    const { data } = await api.get<ApiResponse<ProfessorDashboard>>(
      "/professor/dashboard",
    );
    return data.data;
  };

// ──────────────────────────────────────────────
// Students
// ──────────────────────────────────────────────
export const createStudentApi = async (
  input: CreateStudentInput,
): Promise<ProfessorStudent> => {
  const { data } = await api.post<ApiResponse<ProfessorStudent>>(
    "/professor/students",
    input,
  );
  return data.data;
};

export const getProfessorStudentsApi =
  async (): Promise<ProfessorStudentList> => {
    const { data } = await api.get<ApiResponse<ProfessorStudentList>>(
      "/professor/students",
    );
    return data.data;
  };

export const updateStudentApi = async (
  studentId: string,
  input: UpdateStudentInput,
): Promise<ProfessorStudent> => {
  const { data } = await api.patch<ApiResponse<ProfessorStudent>>(
    `/professor/students/${studentId}`,
    input,
  );
  return data.data;
};

export const deleteStudentApi = async (
  studentId: string,
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/professor/students/${studentId}`,
  );
  return data;
};

// ──────────────────────────────────────────────
// Enrollments
// ──────────────────────────────────────────────
export const getProfessorEnrollmentsApi = async (): Promise<EnrollmentList> => {
  const { data } = await api.get<ApiResponse<EnrollmentList>>(
    "/professor/enrollments",
  );
  return data.data;
};

export const updateEnrollmentApi = async (
  enrollmentId: string,
  input: UpdateEnrollmentInput,
): Promise<Enrollment> => {
  const { data } = await api.patch<ApiResponse<Enrollment>>(
    `/professor/enrollments/${enrollmentId}`,
    input,
  );
  return data.data;
};

// ──────────────────────────────────────────────
// Batches
// GET /professor/batches → { success, data: BatchListItem[] }
// ──────────────────────────────────────────────
export const createBatchApi = async (
  input: CreateBatchInput,
): Promise<BatchDetail> => {
  const { data } = await api.post<ApiResponse<BatchDetail>>(
    "/professor/batches",
    input,
  );
  return data.data;
};

export const getProfessorBatchesApi = async (): Promise<BatchList> => {
  const { data } = await api.get<ApiResponse<BatchList>>("/professor/batches");
  return data.data;
};

export const getProfessorBatchDetailApi = async (
  batchId: string,
): Promise<BatchDetail> => {
  const { data } = await api.get<ApiResponse<BatchDetail>>(
    `/professor/batches/${batchId}`,
  );
  return data.data;
};

export const updateBatchApi = async (
  batchId: string,
  input: UpdateBatchInput,
): Promise<BatchDetail> => {
  const { data } = await api.patch<ApiResponse<BatchDetail>>(
    `/professor/batches/${batchId}`,
    input,
  );
  return data.data;
};

export const deleteBatchApi = async (
  batchId: string,
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/professor/batches/${batchId}`,
  );
  return data;
};

// ──────────────────────────────────────────────
// Subjects
// ──────────────────────────────────────────────
export const createSubjectApi = async (
  batchId: string,
  input: CreateSubjectInput,
): Promise<SubjectDetail> => {
  const { data } = await api.post<ApiResponse<SubjectDetail>>(
    `/professor/batches/${batchId}/subjects`,
    input,
  );
  return data.data;
};

export const getProfessorSubjectDetailApi = async (
  subjectId: string,
): Promise<SubjectDetail> => {
  const { data } = await api.get<ApiResponse<SubjectDetail>>(
    `/professor/subjects/${subjectId}`,
  );
  return data.data;
};

export const updateSubjectApi = async (
  subjectId: string,
  input: UpdateSubjectInput,
): Promise<SubjectDetail> => {
  const { data } = await api.patch<ApiResponse<SubjectDetail>>(
    `/professor/subjects/${subjectId}`,
    input,
  );
  return data.data;
};

export const deleteSubjectApi = async (
  subjectId: string,
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/professor/subjects/${subjectId}`,
  );
  return data;
};

// ──────────────────────────────────────────────
// Topics
// ──────────────────────────────────────────────
export const createTopicApi = async (
  subjectId: string,
  input: CreateTopicInput,
): Promise<TopicDetail> => {
  const { data } = await api.post<ApiResponse<TopicDetail>>(
    `/professor/subjects/${subjectId}/topics`,
    input,
  );
  return data.data;
};

export const getProfessorTopicDetailApi = async (
  topicId: string,
): Promise<TopicDetail> => {
  const { data } = await api.get<ApiResponse<TopicDetail>>(
    `/professor/topics/${topicId}`,
  );
  return data.data;
};

export const updateTopicApi = async (
  topicId: string,
  input: UpdateTopicInput,
): Promise<TopicDetail> => {
  const { data } = await api.patch<ApiResponse<TopicDetail>>(
    `/professor/topics/${topicId}`,
    input,
  );
  return data.data;
};

export const deleteTopicApi = async (
  topicId: string,
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/professor/topics/${topicId}`,
  );
  return data;
};

// ──────────────────────────────────────────────
// Lectures
// ──────────────────────────────────────────────
export const createLectureApi = async (
  topicId: string,
  input: CreateLectureInput,
): Promise<LectureDetail> => {
  const { data } = await api.post<ApiResponse<LectureDetail>>(
    `/professor/topics/${topicId}/lectures`,
    input,
  );
  return data.data;
};

export const getProfessorLectureDetailApi = async (
  lectureId: string,
): Promise<LectureDetail> => {
  const { data } = await api.get<ApiResponse<LectureDetail>>(
    `/professor/lectures/${lectureId}`,
  );
  return data.data;
};

export const updateLectureApi = async (
  lectureId: string,
  input: UpdateLectureInput,
): Promise<LectureDetail> => {
  const { data } = await api.patch<ApiResponse<LectureDetail>>(
    `/professor/lectures/${lectureId}`,
    input,
  );
  return data.data;
};

export const deleteLectureApi = async (
  lectureId: string,
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/professor/lectures/${lectureId}`,
  );
  return data;
};

// ──────────────────────────────────────────────
// Lecture Content
// ──────────────────────────────────────────────
export const createLectureContentApi = async (
  lectureId: string,
  input: CreateLectureContentInput,
): Promise<LectureContent> => {
  const { data } = await api.post<ApiResponse<LectureContent>>(
    `/professor/lectures/${lectureId}/contents`,
    input,
  );
  return data.data;
};

export const updateLectureContentApi = async (
  contentId: string,
  input: UpdateLectureContentInput,
): Promise<LectureContent> => {
  const { data } = await api.patch<ApiResponse<LectureContent>>(
    `/professor/contents/${contentId}`,
    input,
  );
  return data.data;
};

export const deleteLectureContentApi = async (
  contentId: string,
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/professor/contents/${contentId}`,
  );
  return data;
};
