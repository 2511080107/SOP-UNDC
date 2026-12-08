import { supabase } from '@/lib/supabase/client';
import type { CreateReportDTO } from '@/types/dto';
import type { LostItem } from '@/types/domain';
import { uploadItemImage } from './storage.service';
import { ensureProfile } from '@/features/auth/services/auth.service';

export async function createReport(dto: CreateReportDTO, userId: string, userEmail?: string | null, fullName?: string | null): Promise<LostItem> {
  await ensureProfile(userId, userEmail, fullName);

  let image_path: string | null = null;
  let image_url: string | null = null;

  if (dto.image_file) {
    const uploaded = await uploadItemImage(dto.image_file, userId);
    image_path = uploaded.path;
    image_url = uploaded.publicUrl;
  }

  const payload = {
    reported_by: userId,
    category_id: dto.category_id,
    location_id: dto.location_id,
    title: dto.title,
    description: dto.description,
    report_type: dto.report_type,
    status: 'perdido',
    event_date: dto.event_date,
    event_time: dto.event_time || null,
    image_path,
    image_url,
    contact_name: dto.contact_name,
    contact_email: dto.contact_email,
    contact_phone: dto.contact_phone || null,
    contact_university_code: dto.contact_university_code || null,
    contact_dni: dto.contact_dni || null,
    contact_role: dto.contact_role,
  };

  const { data, error } = await supabase.from('lost_items').insert(payload).select('*').single();
  if (error) throw error;
  return data as unknown as LostItem;
}

export async function listMyReports(userId: string): Promise<LostItem[]> {
  const { data, error } = await supabase
    .from('lost_items')
    .select('*')
    .eq('reported_by', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as LostItem[]) ?? [];
}
