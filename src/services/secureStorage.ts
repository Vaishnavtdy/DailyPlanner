import { createMMKV } from 'react-native-mmkv';

/**
 * Encrypted MMKV instance reserved for sensitive data — Supabase session /
 * refresh tokens, etc. MMKV encrypts the file on disk with this key.
 *
 * NOTE: For a production release, don't ship the key as a literal. Generate
 * a random key on first launch and store *that* in the OS keychain via
 * `react-native-keychain`, then pass it here. This keeps the scaffold
 * dependency-light while leaving a clear upgrade path.
 */
const secureStorage = createMMKV({
  id: 'daily-planner-secure-storage',
  encryptionKey: 'daily-planner-secure-key-v1',
});

/**
 * Storage adapter matching the shape Supabase's `SupportedStorage` interface
 * expects (`getItem`/`setItem`/`removeItem` returning promises). Pass this
 * to `createClient(..., { auth: { storage } })` so sessions survive restarts
 * without ever touching plain AsyncStorage.
 */
export const supabaseSecureStorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    const value = secureStorage.getString(key);
    return value ?? null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    secureStorage.set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    secureStorage.remove(key);
  },
};

export default secureStorage;
