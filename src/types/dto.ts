import type { ContactRole, ItemStatus, ReportType } from './enums';

export interface CreateReportDTO {
  title: string;
  description: string;
  category_id: string;
  location_id: string;
  report_type: ReportType;
  event_date: string;
  event_time?: string;
  image_file?: File | null;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  contact_university_code?: string;
  contact_dni?: string;
  contact_role: ContactRole;
}

export interface ClaimItemDTO {
  item_id: string;
  claimant_full_name: string;
  claimant_document_type: 'dni' | 'codigo_universitario';
  claimant_document_number: string;
  claimant_phone?: string;
  claimant_email?: string;
  claimant_role?: ContactRole | 'externo';
  verification_notes?: string;
}

export interface ItemFiltersDTO {
  q?: string;
  status?: ItemStatus | 'all';
  category_id?: string;
  location_id?: string;
  date_from?: string;
  date_to?: string;
}
