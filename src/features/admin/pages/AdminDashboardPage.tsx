import { useEffect, useMemo, useState } from 'react';
import { listAllItems } from '../services/admin-items.service';
import type { LostItem } from '@/types/domain';
import { supabase } from '@/lib/supabase/client';

export function AdminDashboardPage() {
  const [items, setItems] = useState<LostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listAllItems());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las métricas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  useEffect(() => {
    const channel = supabase
      .channel('admin-dashboard-items')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lost_items' }, () => { void load(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, []);

  const metrics = useMemo(() => {
    const total = items.length;
    const pending = items.filter((i) => i.status === 'perdido' || i.status === 'en_custodia').length;
    const claimed = items.filter((i) => i.status === 'reclamado').length;
    const rate = total > 0 ? Math.round((claimed / total) * 100) : 0;
    return { total, pending, claimed, rate };
  }, [items]);

  const recent = useMemo(() => items.slice(0, 8), [items]);

  const cards = [
    { label: 'Total registrados', value: String(metrics.total), tone: 'bg-slate-50 text-slate-900', ring: 'ring-slate-200' },
    { label: 'Pendientes / En custodia', value: String(metrics.pending), tone: 'bg-amber-50 text-amber-700', ring: 'ring-amber-200' },
    { label: 'Reclamados / Entregados', value: String(metrics.claimed), tone: 'bg-emerald-50 text-emerald-700', ring: 'ring-emerald-200' },
    { label: 'Tasa de recuperación', value: `${metrics.rate}%`, tone: 'bg-blue-50 text-blue-700', ring: 'ring-blue-200' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard administrativo</h2>
        <p className="text-sm text-slate-500">Resumen operativo de objetos perdidos UNDC.</p>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`mt-2 inline-flex rounded-lg px-3 py-1 text-2xl font-bold ring-1 ring-inset ${c.tone} ${c.ring}`}>
              {loading ? '...' : c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Reportes recientes</h3>
          <span className="text-xs text-slate-500">Últimos 8 registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2 font-medium">Título</th>
                <th className="px-3 py-2 font-medium">Tipo</th>
                <th className="px-3 py-2 font-medium">Estado</th>
                <th className="px-3 py-2 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 font-medium text-slate-800">{item.title}</td>
                  <td className="px-3 py-2 text-slate-600 capitalize">{item.report_type}</td>
                  <td className="px-3 py-2 text-slate-600 capitalize">{item.status.replace('_', ' ')}</td>
                  <td className="px-3 py-2 text-slate-500">{new Date(item.created_at).toLocaleDateString('es-PE')}</td>
                </tr>
              ))}
              {!loading && recent.length === 0 && (
                <tr><td className="px-3 py-6 text-center text-slate-500" colSpan={4}>Sin registros aún.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

