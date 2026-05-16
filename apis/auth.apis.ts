// ============================================================
// apis/auth.apis.ts
// FIX: refreshApi sends refreshToken in body from MMKV
// ============================================================

import api from "./client";
import { getStoredRefreshToken } from "../store/auth.store";
import type {
  LoginInput,
  LoginResponse,
  RefreshResponse,
  ForgotPasswordInput,
  ResetPasswordInput,
  MessageResponse,
} from "../type/auth.type";

// POST /api/auth/login
export const loginApi = async (input: LoginInput): Promise<LoginResponse> => {
  const { data } = await api.post<LoginResponse>("/auth/login", input);
  return data;
};

// POST /api/auth/logout
export const logoutApi = async (): Promise<MessageResponse> => {
  const { data } = await api.post<MessageResponse>("/auth/logout");
  return data;
};

// POST /api/auth/refresh
// Sends refreshToken in body — RN has no cookie jar.
// Note: the 401 interceptor in client.ts also calls this
// endpoint directly (not this function) to avoid circular deps.
// This function is for manual refresh calls if ever needed.
export const refreshApi = async (): Promise<RefreshResponse> => {
  const refreshToken = getStoredRefreshToken();
  const { data } = await api.post<RefreshResponse>("/auth/refresh", {
    refreshToken,
  });
  return data;
};

// POST /api/auth/forgot-password
export const forgotPasswordApi = async (
  input: ForgotPasswordInput
): Promise<MessageResponse> => {
  const { data } = await api.post<MessageResponse>(
    "/auth/forgot-password",
    input
  );
  return data;
};

// POST /api/auth/reset-password
export const resetPasswordApi = async (
  input: ResetPasswordInput
): Promise<MessageResponse> => {
  const { data } = await api.post<MessageResponse>(
    "/auth/reset-password",
    input
  );
  return data;
};

// DELETE /api/auth/student/:studentId/device — professor only
export const resetStudentDeviceApi = async (
  studentId: string
): Promise<MessageResponse> => {
  const { data } = await api.delete<MessageResponse>(
    `/auth/student/${studentId}/device`
  );
  return data;
};