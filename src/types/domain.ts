import type { ContactRole, ItemStatus, NotificationType, ReportType, UserRole } from './enums';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  university_code: string | null;
  dni: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface Location {
  id: string;
  name: string;
  campus: string | null;
  is_active: boolean;
}

export interface LostItem {
  id: string;
  reported_by: string;
  category_id: string;
  location_id: string;
  title: string;
  description: string;
  report_type: ReportType;
  status: ItemStatus;
  event_date: string;
  event_time: string | null;
  image_path: string | null;
  image_url: string | null;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  contact_university_code: string | null;
  contact_dni: string | null;
  contact_role: ContactRole;
  admin_notes: string | null;
  claimed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Claim {
  id: string;
  item_id: string;
  delivered_by: string;
  claimant_full_name: string;
  claimant_document_type: 'dni' | 'codigo_universitario';
  claimant_document_number: string;
  claimant_phone: string | null;
  claimant_email: string | null;
  claimant_role: ContactRole | 'externo' | null;
  verification_notes: string | null;
  delivered_at: string;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_id: string;
  item_id: string | null;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
