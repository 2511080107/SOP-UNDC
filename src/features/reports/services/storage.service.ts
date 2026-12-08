import { supabase } from '@/lib/supabase/client';
import { STORAGE_BUCKETS } from '@/lib/constants';

export async function uploadItemImage(file: File, ownerId: string): Promise<{ path: string; publicUrl: string }> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `items/${ownerId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKETS.LOST_ITEMS).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(STORAGE_BUCKETS.LOST_ITEMS).getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}
