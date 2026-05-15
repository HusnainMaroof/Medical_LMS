import AsyncStorage from "@react-native-async-storage/async-storage";

import { create } from "zustand";

import { persist, createJSONStorage } from "zustand/middleware";

type User = {
  id: string;
  name: string;
};

type AuthStore = {
  user: User | null;

  login: (user: User) => void;

  logout: () => void;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,

      login: (user) =>
        set({
          user,
        }),

      logout: () =>
        set({
          user: null,
        }),
    }),
    {
      name: "auth-storage",

      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);