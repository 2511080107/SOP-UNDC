import { supabase } from '@/lib/supabase/client';
import type { Profile } from '@/types/domain';

export async function signInWithPassword(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithPassword(email: string, password: string, fullName: string) {
  return supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function getSession() {
  return supabase.auth.getSession();
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return (data as Profile | null) ?? null;
}

export async function ensureProfile(userId: string, email?: string | null, fullName?: string | null): Promise<Profile | null> {
  const existing = await getProfile(userId);
  if (existing) return existing;

  const fallbackName =
    (fullName && fullName.trim()) ||
    (email ? email.split('@')[0] : null) ||
    'Usuario';

  const { error: insertError } = await supabase.from('profiles').insert({
    id: userId,
    email: (email ?? '').trim(),
    full_name: fallbackName,
    role: 'usuario',
  });

  if (insertError) {
    const existingAfter = await getProfile(userId);
    if (existingAfter) return existingAfter;
    // si el insert falla por RLS/duplicado, no bloqueamos la app; el trigger o admin puede corregirlo
    console.warn('ensureProfile insert warning:', insertError.message);
    return null;
  }

  return getProfile(userId);
}
