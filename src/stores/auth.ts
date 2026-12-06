import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { paths } from '@/router/paths';
import router from '@/router';
import { queryClient } from '@/config/queryClient';

const AUTH_STORAGE_KEY = 'auth';

export interface LoginPayload {
  access_token: string;
  refresh_token: string;
  user: unknown;
}

export interface AuthState {
  accessToken: string;
  refreshToken: string;
  // Replace with your exact User type
  user: unknown;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  clearAuth: () => void;
  getRefreshToken: () => Promise<void>;
}

// Read it in components with a selector (`useAuthStore((s) => s.user)`), and outside React
// (interceptors, guards) with `useAuthStore.getState()`.
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: '',
      refreshToken: '',
      user: null,

      // isAuthenticated: derive it from the token once there is a backend (`!!accessToken`).
      isAuthenticated: true,

      login: async (payload) => {
        set({
          accessToken: payload.access_token,
          refreshToken: payload.refresh_token,
          user: payload.user,
        });
      },

      clearAuth: () => {
        set({ accessToken: '', refreshToken: '', user: null });
        queryClient.clear();
        void router.navigate(paths.auth.login);
      },

      getRefreshToken: async () => {
        try {
          // Execute token refresh API request here, for example:
          // const res = await api.post('/refresh-token', { refresh_token: get().refreshToken });
          // set({ accessToken: res.data.access_token, refreshToken: res.data.refresh_token });
        } catch {
          get().clearAuth();
        }
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: ({ accessToken, refreshToken, user }) => ({ accessToken, refreshToken, user }),
    }
  )
);
