import { supabase } from '@/lib/supabase/client';
import type { Category, Location } from '@/types/domain';

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').eq('is_active', true).order('name');
  if (error) throw error;
  return (data as unknown as Category[]) ?? [];
}

export async function listLocations(): Promise<Location[]> {
  const { data, error } = await supabase.from('locations').select('*').eq('is_active', true).order('name');
  if (error) throw error;
  return (data as unknown as Location[]) ?? [];
}
