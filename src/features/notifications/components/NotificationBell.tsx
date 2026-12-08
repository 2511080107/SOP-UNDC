import { useEffect, useRef, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { formatDate } from '@/lib/utils';

export function NotificationBell() {
  const { user } = useAuth();
  const { notifications, unreadCount, markRead } = useNotifications(user?.id);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-200"
        aria-label="Notificaciones"
      >
        <Bell size={14} />
        <span className="hidden sm:inline">Notificaciones</span>
        {unreadCount > 0 && (
          <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-blue-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-900">Notificaciones</p>
            <p className="text-xs text-slate-500">{unreadCount > 0 ? `${unreadCount} sin leer` : 'Al día'}</p>
          </div>
          <div className="max-h-80 overflow-auto">
            {notifications.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-slate-500">No tienes notificaciones.</p>
            )}
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => { if (!n.is_read) void markRead(n.id); }}
                className={`block w-full border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50 ${n.is_read ? 'bg-white' : 'bg-blue-50/40'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm ${n.is_read ? 'text-slate-700' : 'font-medium text-slate-900'}`}>{n.title}</p>
                  {!n.is_read && <Check size={14} className="mt-0.5 shrink-0 text-blue-600" />}
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDate(n.created_at)}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


