// ============================================================
// store/auth.store.ts
// Changes:
//   1. Added REFRESH_TOKEN key + persistRefreshToken helper
//   2. setAuth signature: (user, accessToken, refreshToken)
//   3. updateToken signature: (accessToken, refreshToken, user)
//   4. clearAuth removes refreshToken from MMKV
//   5. Exported getStoredRefreshToken() for client.ts interceptor
// ============================================================

import { create } from "zustand";
import { createMMKV } from "react-native-mmkv";
import type { MMKV } from "react-native-mmkv";
import type { AuthStore, AuthUser } from "../type/auth.type";

// ── Lazy singleton ────────────────────────────────────────────
let _authStorage: MMKV | null = null;

function getAuthStorage(): MMKV {
  if (_authStorage === null) {
    _authStorage = createMMKV({ id: "auth-store" });
  }
  return _authStorage;
}

// ── Keys ──────────────────────────────────────────────────────
const K = {
  USER:          "user",
  TOKEN:         "accessToken",
  REFRESH_TOKEN: "refreshToken", // ← added
  DEVICE_ID:     "deviceId",
} as const;

// ── Internal helpers ──────────────────────────────────────────
function persistUser(user: AuthUser): void {
  try { getAuthStorage().set(K.USER, JSON.stringify(user)); } catch {}
}

function persistToken(token: string): void {
  try { getAuthStorage().set(K.TOKEN, token); } catch {}
}

function persistRefreshToken(token: string): void {
  try { getAuthStorage().set(K.REFRESH_TOKEN, token); } catch {}
}

function loadUser(): AuthUser | null {
  try {
    const raw = getAuthStorage().getString(K.USER);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch { return null; }
}

function loadToken(): string | null {
  try { return getAuthStorage().getString(K.TOKEN) ?? null; } catch { return null; }
}

function clearAuthStorage(): void {
  try {
    const s = getAuthStorage();
    s.remove(K.USER);
    s.remove(K.TOKEN);
    s.remove(K.REFRESH_TOKEN); // ← wipe on logout
    // DEVICE_ID intentionally kept — survives logout
  } catch {}
}

// ── Exported helpers for client.ts ───────────────────────────
// client.ts reads these synchronously without importing Zustand
// (avoids circular dependency at module level)

export function getStoredToken(): string | null {
  return loadToken();
}

export function getStoredRefreshToken(): string | null {
  try { return getAuthStorage().getString(K.REFRESH_TOKEN) ?? null; } catch { return null; }
}

export function getStoredDeviceId(): string | null {
  try { return getAuthStorage().getString(K.DEVICE_ID) ?? null; } catch { return null; }
}

export function storeDeviceId(deviceId: string): void {
  try { getAuthStorage().set(K.DEVICE_ID, deviceId); } catch {}
}

// ── Zustand store ─────────────────────────────────────────────
export const useAuthStore = create<AuthStore>((set) => ({
  user:        loadUser(),
  accessToken: loadToken(),
  isHydrated:  false,

  setHydrated: () => set({ isHydrated: true }),

  // Called after login — persists all three to MMKV
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => {
    persistUser(user);
    persistToken(accessToken);
    persistRefreshToken(refreshToken);
    set({ user, accessToken });
  },

  // Called after silent refresh — rotates both tokens
  updateToken: (accessToken: string, refreshToken: string, user: AuthUser) => {
    persistToken(accessToken);
    persistRefreshToken(refreshToken);
    persistUser(user);
    set({ accessToken, user });
  },

  clearAuth: () => {
    clearAuthStorage();
    set({ user: null, accessToken: null });
  },
}));

// ── Selectors ─────────────────────────────────────────────────
export const selectUser        = (s: AuthStore) => s.user;
export const selectRole        = (s: AuthStore) => s.user?.role ?? null;
export const selectIsHydrated  = (s: AuthStore) => s.isHydrated;
export const selectIsLoggedIn  = (s: AuthStore) =>
  s.user !== null && s.accessToken !== null;