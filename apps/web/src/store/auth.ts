import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserProfile } from "@tapx/shared";
import { api } from "../lib/api";

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, companyName: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: UserProfile) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,

      login: async (email, password) => {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("tapx_token", data.token);
        set({ token: data.token, user: data.user });
      },

      signup: async (email, password, companyName) => {
        const { data } = await api.post("/auth/signup", { email, password, companyName });
        localStorage.setItem("tapx_token", data.token);
        set({ token: data.token, user: data.user });
      },

      logout: () => {
        localStorage.removeItem("tapx_token");
        set({ token: null, user: null });
      },

      updateUser: (user) => set({ user }),
    }),
    {
      name: "tapx_auth",
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
