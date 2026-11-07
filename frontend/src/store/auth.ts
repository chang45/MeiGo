import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as authApi from '../api/auth';
import type { LoginInput, RegisterInput, User } from '../types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setUser(user) {
        set({ user });
      },
      async login(input) {
        const result = await authApi.login(input);
        set({ user: result.user, token: result.token });
        return result.user;
      },
      async register(input) {
        const result = await authApi.register(input);
        if (result.token) {
          set({ user: result.user, token: result.token });
        } else {
          set({ user: null, token: null });
        }
        return result.user;
      },
      logout() {
        set({ user: null, token: null });
      },
    }),
    {
      name: 'meigo-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
);
