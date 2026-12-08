import { supabase } from '@/lib/supabase/client';
import type { ItemFiltersDTO } from '@/types/dto';
import type { LostItem } from '@/types/domain';

export async function listAllItems(filters: ItemFiltersDTO = {}): Promise<LostItem[]> {
  let query = supabase.from('lost_items').select('*').order('created_at', { ascending: false });

  if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status);
  if (filters.category_id) query = query.eq('category_id', filters.category_id);
  if (filters.location_id) query = query.eq('location_id', filters.location_id);
  if (filters.date_from) query = query.gte('event_date', filters.date_from);
  if (filters.date_to) query = query.lte('event_date', filters.date_to);
  if (filters.q) query = query.or(`title.ilike.%${filters.q}%,description.ilike.%${filters.q}%`);

  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as LostItem[]) ?? [];
}

export async function updateItemStatus(itemId: string, status: LostItem['status']) {
  const { error } = await supabase.from('lost_items').update({ status }).eq('id', itemId);
  if (error) throw error;
}
