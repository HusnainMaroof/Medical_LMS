// ============================================================
// apis/student.apis.ts
// ============================================================

import api from "./client";
import type {
  StudentDashboard,
  StudentBatchListData,
  BatchDetail,
  TopicDetail,
  LectureDetail,
  StudentProfileFull,
  StudentDashboardResponse,
  StudentBatchListResponse,
  StudentBatchDetailResponse,
  StudentTopicDetailResponse,
  StudentLectureDetailResponse,
  StudentProfileResponse,
  ChangePasswordInput,          // ← now from student.type (has currentPassword/newPassword)
} from "../type/student.type";
// ❌ REMOVED: import type { ChangePasswordInput } from "../type/auth.type";

export const getStudentDashboardApi = async (): Promise<StudentDashboard> => {
  const { data } = await api.get<StudentDashboardResponse>("/student/dashboard");
  return data.data;
};

export const getStudentBatchesApi = async (): Promise<StudentBatchListData> => {
  const { data } = await api.get<StudentBatchListResponse>("/student/batches");
  return data.data;
};

export const getStudentBatchDetailApi = async (
  batchId: string,
): Promise<BatchDetail> => {
  const { data } = await api.get<StudentBatchDetailResponse>(
    `/student/batches/${batchId}`,
  );
  return data.data;
};

export const getStudentTopicDetailApi = async (
  topicId: string,
): Promise<TopicDetail> => {
  const { data } = await api.get<StudentTopicDetailResponse>(
    `/student/topics/${topicId}`,
  );
  return data.data;
};

export const getStudentLectureDetailApi = async (
  lectureId: string,
): Promise<LectureDetail> => {
  const { data } = await api.get<StudentLectureDetailResponse>(
    `/student/lectures/${lectureId}`,
  );
  return data.data;
};

export const getStudentProfileApi = async (): Promise<StudentProfileFull> => {
  const { data } = await api.get<StudentProfileResponse>("/student/profile");
  return data.data;
};

export const changeStudentPasswordApi = async (
  input: ChangePasswordInput,
): Promise<{ success: boolean; message: string }> => {
  const { data } = await api.patch<{ success: boolean; message: string }>(
    "/student/profile/password",
    input,
  );
  return data;
};