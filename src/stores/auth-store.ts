import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "@/types";
import type { Language } from "@/lib/constants";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  language: Language;

  setUser: (user: User | null) => void;
  setRole: (role: UserRole) => void;
  setLanguage: (lang: Language) => void;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithOTP: (phone: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      language: "en",

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setRole: (role) => {
        const user = get().user;
        if (user) set({ user: { ...user, role } });
      },

      setLanguage: (language) => {
        const user = get().user;
        if (user) set({ user: { ...user, language }, language });
        else set({ language });
      },

      login: async (email, password) => {
        set({ isLoading: true });
        // Simulated auth — replace with Supabase auth
        await new Promise((r) => setTimeout(r, 1000));
        const mockUser: User = {
          id: `user-${Date.now()}`,
          email,
          fullName: email.split("@")[0],
          role: "rider",
          language: get().language,
          createdAt: new Date().toISOString(),
        };
        set({ user: mockUser, isAuthenticated: true, isLoading: false });
      },

      loginWithGoogle: async () => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 1500));
        const mockUser: User = {
          id: `user-google-${Date.now()}`,
          email: "user@gmail.com",
          fullName: "Google User",
          role: "rider",
          language: get().language,
          createdAt: new Date().toISOString(),
        };
        set({ user: mockUser, isAuthenticated: true, isLoading: false });
      },

      loginWithOTP: async (phone) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 1000));
        const mockUser: User = {
          id: `user-otp-${Date.now()}`,
          email: "",
          phone,
          fullName: "Phone User",
          role: "rider",
          language: get().language,
          createdAt: new Date().toISOString(),
        };
        set({ user: mockUser, isAuthenticated: true, isLoading: false });
      },

      signup: async (email, password, fullName) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 1200));
        const mockUser: User = {
          id: `user-${Date.now()}`,
          email,
          fullName,
          role: "rider",
          language: get().language,
          createdAt: new Date().toISOString(),
        };
        set({ user: mockUser, isAuthenticated: true, isLoading: false });
      },

      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "velocityride-auth",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        language: state.language,
      }),
    }
  )
);
