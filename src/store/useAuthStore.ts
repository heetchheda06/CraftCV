import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, type AuthUser } from '../services/api';
import { useResumeStore } from './useResumeStore';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface OpenAuthOptions {
  message?: string;
  onAfterAuth?: () => void;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  authModalOpen: boolean;
  authPromptMessage: string | null;
  pendingAction: (() => void) | null;
  cloudSyncStatus: CloudSyncStatus;
  cloudError: string | null;
  lastCloudSyncAt: string | null;

  openAuthModal: (options?: OpenAuthOptions) => void;
  closeAuthModal: () => void;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
  setCloudStatus: (status: CloudSyncStatus, error?: string | null) => void;
  verifySession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      authModalOpen: false,
      authPromptMessage: null,
      pendingAction: null,
      cloudSyncStatus: 'idle',
      cloudError: null,
      lastCloudSyncAt: null,

      openAuthModal: (options) =>
        set({
          authModalOpen: true,
          authPromptMessage: options?.message ?? null,
          pendingAction: options?.onAfterAuth ?? null,
        }),

      closeAuthModal: () =>
        set({
          authModalOpen: false,
          authPromptMessage: null,
          pendingAction: null,
        }),

      setSession: (token, user) => {
        const afterAuth = get().pendingAction;
        set({
          token,
          user,
          authModalOpen: false,
          authPromptMessage: null,
          pendingAction: null,
          cloudSyncStatus: 'synced',
          cloudError: null,
          lastCloudSyncAt: new Date().toISOString(),
        });
        if (afterAuth) {
          window.setTimeout(() => {
            afterAuth();
          }, 80);
        }
      },

      logout: () => {
        useResumeStore.getState().resetForLogout();
        set({
          token: null,
          user: null,
          cloudSyncStatus: 'idle',
          cloudError: null,
          lastCloudSyncAt: null,
        });
      },

      setCloudStatus: (cloudSyncStatus, error = null) =>
        set({
          cloudSyncStatus,
          cloudError: error,
          ...(cloudSyncStatus === 'synced'
            ? { lastCloudSyncAt: new Date().toISOString() }
            : {}),
        }),

      verifySession: async () => {
        const token = get().token;
        if (!token) return;
        try {
          const { user } = await api.me(token);
          set({ user });
        } catch {
          set({ token: null, user: null, cloudSyncStatus: 'idle' });
        }
      },
    }),
    {
      name: 'foliocv-auth-v1',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);
