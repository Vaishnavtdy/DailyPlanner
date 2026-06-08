import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as authService from '../services/authService';
import type { AuthStatus, LoginCredentials, RegisterCredentials, User } from '../types';
import { StorageKeys, zustandMMKVStorage } from '../utils/storage';

interface AuthStoreState {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
  error: string | null;
}

interface AuthStoreActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  clearError: () => void;
}

type AuthStore = AuthStoreState & AuthStoreActions;

const initialState: AuthStoreState = {
  status: 'idle',
  user: null,
  accessToken: null,
  error: null,
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong';
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      ...initialState,

      login: async (credentials) => {
        set({ status: 'loading', error: null });
        try {
          const { user, accessToken } = await authService.signIn(credentials);
          set({ status: 'authenticated', user, accessToken, error: null });
        } catch (error) {
          set({ status: 'unauthenticated', error: errorMessage(error) });
        }
      },

      register: async (credentials) => {
        set({ status: 'loading', error: null });
        try {
          const { user, accessToken } = await authService.signUp(credentials);
          set({ status: 'authenticated', user, accessToken, error: null });
        } catch (error) {
          set({ status: 'unauthenticated', error: errorMessage(error) });
        }
      },

      logout: async () => {
        set({ status: 'loading', error: null });
        try {
          await authService.signOut();
        } finally {
          set({ ...initialState, status: 'unauthenticated' });
        }
      },

      restoreSession: async () => {
        set({ status: 'loading' });
        try {
          const session = await authService.getCurrentSession();
          if (session) {
            set({
              status: 'authenticated',
              user: session.user,
              accessToken: session.accessToken,
              error: null,
            });
          } else {
            set({ status: 'unauthenticated', user: null, accessToken: null });
          }
        } catch (error) {
          set({ status: 'unauthenticated', error: errorMessage(error) });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: StorageKeys.AUTH_STORE,
      storage: createJSONStorage(() => zustandMMKVStorage),
      // Only persist what's needed to restore a session optimistically;
      // the real session truth still lives in Supabase's encrypted storage.
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken }),
    },
  ),
);
