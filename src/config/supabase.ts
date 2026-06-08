import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import { env } from './env';
import { supabaseSecureStorageAdapter } from '../services/secureStorage';

/**
 * App-wide Supabase client.
 *
 * - `storage` is backed by encrypted MMKV so access/refresh tokens never
 *   sit in plaintext (see services/secureStorage.ts).
 * - `autoRefreshToken` needs a manual nudge from `AppState` because
 *   Supabase can't run timers while the app is backgrounded on RN.
 */
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    storage: supabaseSecureStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
