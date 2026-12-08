import { STATUS_CLASS, STATUS_LABEL } from '@/lib/status';
import type { ItemStatus } from '@/types/enums';

export function StatusBadge({ status }: { status: ItemStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_CLASS[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
