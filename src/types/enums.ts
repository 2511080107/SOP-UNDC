export type UserRole = 'usuario' | 'admin';

export type ItemStatus = 'perdido' | 'en_custodia' | 'reclamado' | 'archivado' | 'cancelado';

export type ReportType = 'perdido' | 'encontrado';

export type ContactRole = 'estudiante' | 'docente' | 'personal';

export type ClaimantDocumentType = 'dni' | 'codigo_universitario';

export type NotificationType = 'item_created' | 'status_changed' | 'item_claimed' | 'system';
