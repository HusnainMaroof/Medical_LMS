// ============================================================
// type/auth.type.ts
// ============================================================

export type UserRole = "professor" | "student";
export type PaymentStatus = "paid" | "unpaid";
export type UserStatus = "active" | "suspended";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  studentCode?: string;
  batchId?: string;
  paymentStatus?: PaymentStatus;
}

export interface LoginInput {
  email: string;
  password: string;
  role: UserRole;
}

export interface ForgotPasswordInput {
  email: string;
  role: UserRole;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
  // role removed — backend reads it from the Redis token payload
}

export interface ChangePasswordInput {
  oldPassword: string;
  newPassword: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser; // backend now returns this — updateToken needs it to persist user
}

export interface MessageResponse {
  message: string;
}

export interface AuthStore {
  user: AuthUser | null;
  accessToken: string | null;
  isHydrated: boolean;

  setHydrated: () => void;
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => void;
  updateToken: (accessToken: string, refreshToken: string, user: AuthUser) => void;
  clearAuth: () => void;
}