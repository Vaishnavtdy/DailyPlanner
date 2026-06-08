import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../config/supabase';
import type { LoginCredentials, RegisterCredentials, User } from '../types';

/**
 * Maps a Supabase auth user (+ profile metadata) onto our domain `User`.
 * Keeping this mapping here means the rest of the app never has to know
 * about Supabase's user shape.
 */
function mapSupabaseUser(user: SupabaseUser): User {
  return {
    id: user.id,
    email: user.email ?? '',
    fullName: (user.user_metadata?.full_name as string | undefined) ?? null,
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    createdAt: user.created_at,
  };
}

export async function signIn(credentials: LoginCredentials): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) throw error;
  if (!data.user) throw new Error('Sign in failed: no user returned');

  return {
    user: mapSupabaseUser(data.user),
    accessToken: data.session?.access_token ?? null,
  };
}

export async function signUp(credentials: RegisterCredentials): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const { data, error } = await supabase.auth.signUp({
    email: credentials.email,
    password: credentials.password,
    options: {
      data: { full_name: credentials.fullName },
    },
  });

  if (error) throw error;
  if (!data.user) throw new Error('Registration failed: no user returned');

  return {
    user: mapSupabaseUser(data.user),
    accessToken: data.session?.access_token ?? null,
  };
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentSession(): Promise<{
  user: User;
  accessToken: string | null;
} | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;

  const session: Session | null = data.session;
  if (!session?.user) return null;

  return {
    user: mapSupabaseUser(session.user),
    accessToken: session.access_token,
  };
}
