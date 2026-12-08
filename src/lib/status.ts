import type { ItemStatus } from '@/types/enums';

export const STATUS_LABELS: Record<ItemStatus, string> = {
  perdido: 'Perdido',
  en_custodia: 'En custodia',
  reclamado: 'Reclamado',
  archivado: 'Archivado',
  cancelado: 'Cancelado',
};

export const STATUS_LABEL = STATUS_LABELS;

export const STATUS_OPTIONS: { value: ItemStatus; label: string }[] = [
  { value: 'perdido', label: 'Perdido' },
  { value: 'en_custodia', label: 'En custodia' },
  { value: 'reclamado', label: 'Reclamado' },
  { value: 'archivado', label: 'Archivado' },
  { value: 'cancelado', label: 'Cancelado' },
];

export const STATUS_CLASS: Record<ItemStatus, string> = {
  perdido: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  en_custodia: 'bg-blue-100 text-blue-800 border-blue-200',
  reclamado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  archivado: 'bg-slate-100 text-slate-700 border-slate-200',
  cancelado: 'bg-rose-100 text-rose-800 border-rose-200',
};
