// ============================================================
// apis/client.ts
// Changes:
//   1. Imports getStoredRefreshToken from auth.store
//   2. Refresh call sends { refreshToken } in body (no cookie)
//   3. updateToken called with correct new signature
//      (accessToken, refreshToken, user)
// ============================================================

import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as Application from "expo-application";
import { Platform } from "react-native";
import {
  getStoredToken,
  getStoredRefreshToken,
  getStoredDeviceId,
  storeDeviceId,
} from "../store/auth.store";
import type { RefreshResponse } from "../type/auth.type";

// ── Base URL ──────────────────────────────────────────────────
// Physical device: use your machine's LAN IP (same as Metro)
// Android emulator: 10.0.2.2
// iOS simulator: localhost
export const BASE_URL = "http://10.106.115.231:5000/api";

// ── Device ID init ────────────────────────────────────────────
export const initDeviceId = async (): Promise<void> => {
  if (getStoredDeviceId()) return;

  let deviceId: string;

  if (Platform.OS === "ios") {
    deviceId =
      (await Application.getIosIdForVendorAsync()) ??
      `ios-fallback-${Date.now()}`;
  } else {
    deviceId =
      Application.getAndroidId() ??
      `android-fallback-${Date.now()}`;
  }

  storeDeviceId(deviceId);
};

// ── Axios instance ────────────────────────────────────────────
export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor ───────────────────────────────────────
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token    = getStoredToken();
    const deviceId = getStoredDeviceId();

    if (token)    config.headers.Authorization  = `Bearer ${token}`;
    if (deviceId) config.headers["X-Device-ID"] = deviceId;

    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor — 401 handling ───────────────────────
let isRefreshing = false;

interface QueueItem {
  resolve: (value: unknown) => void;
  reject:  (reason?: unknown) => void;
  config:  InternalAxiosRequestConfig;
}

let failedQueue: QueueItem[] = [];

const processQueue = (
  error: AxiosError | null,
  token: string | null,
): void => {
  failedQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error);
    } else {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      resolve(api(config));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject, config: originalRequest });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const storedRefreshToken = getStoredRefreshToken();

      if (!storedRefreshToken) {
        // No refresh token stored — force login
        const { useAuthStore } = await import("../store/auth.store");
        useAuthStore.getState().clearAuth();
        return Promise.reject(error);
      }

      // Send refreshToken in body — React Native has no cookie jar
      const { data } = await api.post<RefreshResponse>("/auth/refresh", {
        refreshToken: storedRefreshToken,
      });

      const { useAuthStore } = await import("../store/auth.store");
      useAuthStore.getState().updateToken(
        data.accessToken,
        data.refreshToken, // ← rotate stored refresh token
        data.user,
      );

      processQueue(null, data.accessToken);

      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(originalRequest);

    } catch (refreshError: unknown) {
      const e = refreshError as { response?: { data?: unknown; status?: number } };
      console.log("[Refresh] FAILED status:", e?.response?.status);
      console.log("[Refresh] FAILED data:",   JSON.stringify(e?.response?.data));

      processQueue(refreshError as AxiosError, null);

      const { useAuthStore } = await import("../store/auth.store");
      useAuthStore.getState().clearAuth();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;