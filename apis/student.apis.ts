// ============================================================
// apis/student.apis.ts
// All student-related API calls
// All routes: protectRoute + requireStudent on backend
// Content routes: also requirePaidEnrollment
// ============================================================

import api from "./client";
import type {
  StudentDashboard,
  StudentBatchList,
  StudentBatchDetail,
  StudentTopicDetail,
  StudentLectureDetail,
  StudentProfile,
} from "../type/student.type";
import type { ChangePasswordInput, MessageResponse } from "../type/auth.type";

// ──────────────────────────────────────────────
// GET /api/student/dashboard
// Returns: student profile + enrollment + batch summary
// Backend cache: Redis 2min TTL
// ──────────────────────────────────────────────
export const getStudentDashboardApi =
  async (): Promise<StudentDashboard> => {
    const { data } = await api.get<StudentDashboard>("/student/dashboard");
    return data;
  };

// ──────────────────────────────────────────────
// GET /api/student/batches
// Returns: all enrolled batches with paymentStatus
// Backend cache: Redis 5min TTL
// ──────────────────────────────────────────────
export const getStudentBatchesApi =
  async (): Promise<StudentBatchList> => {
    const { data } = await api.get<StudentBatchList>("/student/batches");
    return data;
  };

// ──────────────────────────────────────────────
// GET /api/student/batches/:batchId
// Returns: batch detail with subjects + topics
// Backend cache: Redis 10min TTL
// requirePaidEnrollment — paid students only
// ──────────────────────────────────────────────
export const getStudentBatchDetailApi = async (
  batchId: string
): Promise<StudentBatchDetail> => {
  const { data } = await api.get<StudentBatchDetail>(
    `/student/batches/${batchId}`
  );
  return data;
};

// ──────────────────────────────────────────────
// GET /api/student/topics/:topicId
// Returns: topic detail with lectures list
// Backend cache: Redis 10min TTL
// requirePaidEnrollment — paid students only
// ──────────────────────────────────────────────
export const getStudentTopicDetailApi = async (
  topicId: string
): Promise<StudentTopicDetail> => {
  const { data } = await api.get<StudentTopicDetail>(
    `/student/topics/${topicId}`
  );
  return data;
};

// ──────────────────────────────────────────────
// GET /api/student/lectures/:lectureId
// Returns: lecture detail with content items (video/pdf/link)
// Backend cache: Redis 10min TTL
// requirePaidEnrollment — paid students only (unless isFree)
// ──────────────────────────────────────────────
export const getStudentLectureDetailApi = async (
  lectureId: string
): Promise<StudentLectureDetail> => {
  const { data } = await api.get<StudentLectureDetail>(
    `/student/lectures/${lectureId}`
  );
  return data;
};

// ──────────────────────────────────────────────
// GET /api/student/profile
// Returns: student profile + professor info
// Backend cache: Redis 5min TTL
// ──────────────────────────────────────────────
export const getStudentProfileApi =
  async (): Promise<StudentProfile> => {
    const { data } = await api.get<StudentProfile>("/student/profile");
    return data;
  };

// ──────────────────────────────────────────────
// PATCH /api/student/profile/password
// Body: { oldPassword, newPassword }
// Invalidates profile cache in Redis after change
// ──────────────────────────────────────────────
export const changeStudentPasswordApi = async (
  input: ChangePasswordInput
): Promise<MessageResponse> => {
  const { data } = await api.patch<MessageResponse>(
    "/student/profile/password",
    input
  );
  return data;
};