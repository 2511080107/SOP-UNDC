import { supabase } from '@/lib/supabase/client';
import type { ClaimItemDTO } from '@/types/dto';
import type { Claim } from '@/types/domain';

export async function registerClaim(dto: ClaimItemDTO, adminId: string) {
  const payload = {
    item_id: dto.item_id,
    delivered_by: adminId,
    claimant_full_name: dto.claimant_full_name,
    claimant_document_type: dto.claimant_document_type,
    claimant_document_number: dto.claimant_document_number,
    claimant_phone: dto.claimant_phone || null,
    claimant_email: dto.claimant_email || null,
    claimant_role: dto.claimant_role || null,
    verification_notes: dto.verification_notes || null,
  };
  const { error } = await supabase.from('claims').insert(payload);
  if (error) throw error;
}

export async function getClaimByItemId(itemId: string): Promise<Claim | null> {
  const { data, error } = await supabase
    .from('claims')
    .select('*')
    .eq('item_id', itemId)
    .order('delivered_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as Claim | null) ?? null;
}
