export type UserRole = "student" | "professor" | null;

export interface User {
  email: string;
  role: UserRole;
  deviceId: string;
}
export interface AuthContextType {
  user: User | null;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  isLoading: boolean;
}
