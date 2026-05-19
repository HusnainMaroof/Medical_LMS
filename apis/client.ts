// ============================================================
// apis/client.ts — PRODUCTION FIXED VERSION
//
// Root cause of logout bug:
// Multiple concurrent 401s each triggered their own refresh.
// Second refresh used the already-rotated (old) token →
// backend detected "reuse" → wiped session → forced logout.
//
// Fix: a single refresh lock + promise queue.
// Only ONE refresh ever runs at a time.
// All other 401 requests wait for it, then retry with the
// new token. No backend changes needed.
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
let node_env = "prod";

let prodUrl = "https://medical-lms-backend-kchk.onrender.com/api";
let DevUrl = "http://192.168.18.105:5000/api";

export const BASE_URL = node_env === "dev" ? DevUrl : prodUrl;

// ── Device ID init ────────────────────────────────────────────
export const initDeviceId = async (): Promise<void> => {
  if (getStoredDeviceId()) return;

  let deviceId: string;

  if (Platform.OS === "ios") {
    deviceId =
      (await Application.getIosIdForVendorAsync()) ??
      `ios-fallback-${Date.now()}`;
  } else {
    deviceId = Application.getAndroidId() ?? `android-fallback-${Date.now()}`;
  }

  storeDeviceId(deviceId);
};

// ── Axios instance ────────────────────────────────────────────
export const api = axios.create({
  baseURL: prodUrl,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ── Refresh lock state ────────────────────────────────────────
// isRefreshing: true while a refresh call is in-flight.
// failedQueue:  requests that arrived while refresh was running.
//               They resolve/reject once the refresh settles.
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

// Drain the queue after refresh succeeds or fails.
const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token!);
    }
  });
  failedQueue = [];
};

// ── Request interceptor ───────────────────────────────────────
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();
    const deviceId = getStoredDeviceId();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (deviceId) {
      config.headers["X-Device-ID"] = deviceId;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor ──────────────────────────────────────
api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Only handle 401 errors; let everything else pass through.
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // ── A refresh is already running — queue this request ──────
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          },
          reject,
        });
      });
    }

    // ── This is the FIRST 401 — start the refresh ──────────────
    originalRequest._retry = true;
    isRefreshing = true;

    const storedRefreshToken = getStoredRefreshToken();

    if (!storedRefreshToken) {
      isRefreshing = false;
      processQueue(error, null);
      const { useAuthStore } = await import("../store/auth.store");
      useAuthStore.getState().clearAuth();
      return Promise.reject(error);
    }

    try {
      // IMPORTANT: use plain axios (not `api`) to avoid
      // triggering this interceptor recursively.
      const deviceId = getStoredDeviceId();
      const { data } = await axios.post<RefreshResponse>(
        `${BASE_URL}/auth/refresh`,
        { refreshToken: storedRefreshToken },
        // Forward device ID so backend device-check passes.
        deviceId ? { headers: { "X-Device-ID": deviceId } } : undefined,
      );

      // Persist the new token pair + user to MMKV.
      const { useAuthStore } = await import("../store/auth.store");
      useAuthStore
        .getState()
        .updateToken(data.accessToken, data.refreshToken, data.user);

      // Unblock all queued requests with the new access token.
      processQueue(null, data.accessToken);

      // Retry the original request that triggered the 401.
      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      // Refresh itself failed (token truly expired / reuse detected).
      // Drain queue with error so callers know the session is dead.
      processQueue(refreshError, null);

      const { useAuthStore } = await import("../store/auth.store");
      useAuthStore.getState().clearAuth();

      return Promise.reject(refreshError);
    } finally {
      // Always release the lock, no matter what happened.
      isRefreshing = false;
    }
  },
);

export default api;
