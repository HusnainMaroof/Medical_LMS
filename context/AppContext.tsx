import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, useSegments } from "expo-router";

export type UserRole = "student" | "professor";

interface User {
  email: string;
  role: UserRole;
  id: string;
  name: string; // ← add this
}

let mockUser: User = {
  id: "STU-001",
  email: "student@medlearn.com",
  role: "student",
  name: "Ali Hassan", // ← add this
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, role: UserRole, name: string, id: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const segments = useSegments();
  const router = useRouter();

  // Simulate session restore
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(t);
  }, []);

  // Route protection
  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = (segments[0] as string) === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login" as any);
    } else if (user && inAuthGroup) {
      const target =
        user.role === "student" ? "/(studentDashboard)/home" : "/(professor)/dashboard";
      router.replace(target as any);
    }
  }, [user, segments, isLoading]);

  const login = (email: string, role: UserRole, name: string, id: string) => {
    setUser({ email, role, id, name });
  };

  // useEffect(() => {
  //   // For demo purposes, auto-login the mock user after 1.5s
  //   const t = setTimeout(() => {
  //     setUser(mockUser);
  //   }, 1500);
  // });
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
