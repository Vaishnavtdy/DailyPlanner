import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@env';

/**
 * Single read-through point for build-time environment variables
 * (sourced from `.env` via `react-native-dotenv`, see babel.config.js).
 *
 * Throwing here — instead of deep inside the Supabase client — surfaces
 * misconfiguration immediately on app boot with an actionable message.
 */
function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". Copy .env.example to .env ` +
        'and fill in your Supabase project credentials.',
    );
  }
  return value;
}

export const env = {
  SUPABASE_URL: requireEnv('SUPABASE_URL', SUPABASE_URL),
  SUPABASE_ANON_KEY: requireEnv('SUPABASE_ANON_KEY', SUPABASE_ANON_KEY),
};
