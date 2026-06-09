import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/**
 * Default MMKV instance for general-purpose local persistence
 * (Zustand stores, cached lists, UI preferences, etc).
 *
 * Session tokens / auth secrets do NOT belong here — see
 * `services/secureStorage.ts` for an encrypted instance.
 */
export const storage = createMMKV({ id: 'daily-planner-storage' });

export const StorageKeys = {
  THEME_PREFERENCE: 'theme-preference',
  AUTH_STORE: 'auth-store',
  TASK_STORE: 'task-store',
  NOTIFICATION_STORE: 'notification-store',
} as const;

/**
 * Adapter that lets Zustand's `persist` middleware read/write through MMKV
 * (MMKV is synchronous, so we just wrap it to satisfy `StateStorage`'s
 * async-shaped interface).
 */
export const zustandMMKVStorage: StateStorage = {
  getItem: (name: string) => storage.getString(name) ?? null,
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  removeItem: (name: string) => {
    storage.remove(name);
  },
};
