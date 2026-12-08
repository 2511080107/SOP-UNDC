import { useEffect, useMemo, useState } from 'react';
import { listAllItems, updateItemStatus } from '../services/admin-items.service';
import { getClaimByItemId, registerClaim } from '../services/claims.service';
import { listCategories, listLocations } from '@/features/catalog/services/reference.service';
import type { LostItem, Category, Location, Claim } from '@/types/domain';
import type { ItemStatus, ClaimantDocumentType, ContactRole } from '@/types/enums';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { STATUS_OPTIONS } from '@/lib/status';
import { supabase } from '@/lib/supabase/client';

interface ClaimForm {
  claimant_full_name: string;
  claimant_document_type: ClaimantDocumentType;
  claimant_document_number: string;
  claimant_phone: string;
  claimant_email: string;
  claimant_role: ContactRole | 'externo' | '';
  verification_notes: string;
}

const emptyClaim: ClaimForm = {
  claimant_full_name: '',
  claimant_document_type: 'dni',
  claimant_document_number: '',
  claimant_phone: '',
  claimant_email: '',
  claimant_role: '',
  verification_notes: '',
};

export function AdminItemsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<LostItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState<ItemStatus | 'all'>('all');
  const [categoryId, setCategoryId] = useState('');
  const [locationId, setLocationId] = useState('');

  const [claimingItem, setClaimingItem] = useState<LostItem | null>(null);
  const [claimForm, setClaimForm] = useState<ClaimForm>(emptyClaim);
  const [savingClaim, setSavingClaim] = useState(false);

  const [viewClaimItem, setViewClaimItem] = useState<LostItem | null>(null);
  const [viewClaim, setViewClaim] = useState<Claim | null>(null);
  const [loadingClaim, setLoadingClaim] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllItems({
        q: q || undefined,
        status,
        category_id: categoryId || undefined,
        location_id: locationId || undefined,
      });
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los objetos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void listCategories().then(setCategories).catch(() => {}); void listLocations().then(setLocations).catch(() => {}); }, []);
  useEffect(() => { void load(); }, []);

  useEffect(() => {
    const channel = supabase
      .channel('admin-items-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lost_items' }, () => { void load(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [q, status, categoryId, locationId]);

  const filteredCount = useMemo(() => items.length, [items]);
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? '-';
  const locationName = (id: string) => locations.find((l) => l.id === id)?.name ?? '-';

  const onFilter = (e: React.FormEvent) => { e.preventDefault(); void load(); };

  const onChangeStatus = async (item: LostItem, next: ItemStatus) => {
    if (next === item.status) return;
    setError(null); setNotice(null);
    if (next === 'reclamado') {
      setClaimingItem(item);
      setClaimForm(emptyClaim);
      return;
    }
    const ok = window.confirm(`¿Cambiar estado de "${item.title}" a "${next.replace('_', ' ')}"?`);
    if (!ok) return;
    try {
      await updateItemStatus(item.id, next);
      setNotice('Estado actualizado.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar el estado.');
    }
  };

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimingItem || !user) return;
    setSavingClaim(true);
    setError(null); setNotice(null);
    try {
      await registerClaim({
        item_id: claimingItem.id,
        claimant_full_name: claimForm.claimant_full_name.trim(),
        claimant_document_type: claimForm.claimant_document_type,
        claimant_document_number: claimForm.claimant_document_number.trim(),
        claimant_phone: claimForm.claimant_phone.trim() || undefined,
        claimant_email: claimForm.claimant_email.trim() || undefined,
        claimant_role: (claimForm.claimant_role || undefined) as ContactRole | 'externo' | undefined,
        verification_notes: claimForm.verification_notes.trim() || undefined,
      }, user.id);
      setNotice('Entrega registrada y objeto marcado como reclamado.');
      setClaimingItem(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el reclamo.');
    } finally {
      setSavingClaim(false);
    }
  };

  const openClaimDetail = async (item: LostItem) => {
    setViewClaimItem(item);
    setViewClaim(null);
    setLoadingClaim(true);
    try {
      setViewClaim(await getClaimByItemId(item.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la auditoría del reclamo.');
    } finally {
      setLoadingClaim(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Gestión de objetos</h2>
        <p className="text-sm text-slate-500">Administra reportes, valida reclamos y registra entregas presenciales.</p>
      </div>

      <form onSubmit={onFilter} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card md:grid-cols-5">
        <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 md:col-span-2" placeholder="Buscar título o descripción" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={status} onChange={(e) => setStatus(e.target.value as ItemStatus | 'all')}>
          <option value="all">Todos los estados</option>
          {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={locationId} onChange={(e) => setLocationId(e.target.value)}>
          <option value="">Todas las ubicaciones</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <div className="flex flex-wrap gap-2 md:col-span-5">
          <button type="submit" className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">Aplicar filtros</button>
          <button type="button" onClick={() => { setQ(''); setStatus('all'); setCategoryId(''); setLocationId(''); setTimeout(() => void load(), 0); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Limpiar</button>
          <span className="ml-auto self-center text-sm text-slate-500">{filteredCount} resultado(s)</span>
        </div>
      </form>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Objeto</th>
                <th className="px-4 py-3 font-medium">Categoría / Ubicación</th>
                <th className="px-4 py-3 font-medium">Reportante</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={6}>Cargando...</td></tr>}
              {!loading && items.length === 0 && <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={6}>No hay registros.</td></tr>}
              {items.map((item) => (
                <tr key={item.id} className="align-top hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 overflow-hidden rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                        {item.image_url ? <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" /> : 'N/A'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{item.title}</p>
                        <p className="max-w-xs truncate text-xs text-slate-500">{item.description}</p>
                        <p className="text-[11px] text-slate-400 capitalize">{item.report_type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <p>{categoryName(item.category_id)}</p>
                    <p className="text-xs text-slate-500">{locationName(item.location_id)}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <p>{item.contact_name}</p>
                    <p className="text-xs text-slate-500">{item.contact_email}</p>
                    <p className="text-xs text-slate-400">{item.contact_phone || item.contact_dni || item.contact_university_code || ''}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(item.event_date)}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-2">
                      <select
                        className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-blue-500"
                        value={item.status}
                        onChange={(e) => void onChangeStatus(item, e.target.value as ItemStatus)}
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      {item.status === 'reclamado' && (
                        <button type="button" onClick={() => void openClaimDetail(item)} className="text-left text-xs font-medium text-blue-700 hover:underline">
                          Ver entrega
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {claimingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => !savingClaim && setClaimingItem(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4">
              <h3 className="text-lg font-bold text-slate-900">Registrar entrega / reclamo</h3>
              <p className="text-sm text-slate-500">Objeto: <span className="font-medium text-slate-700">{claimingItem.title}</span>. Completa los datos del reclamante para auditoría.</p>
            </div>
            <form onSubmit={submitClaim} className="grid gap-4 md:grid-cols-2">
              <label className="text-sm md:col-span-2">
                <span className="mb-1 block font-medium text-slate-700">Nombre completo del reclamante *</span>
                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={claimForm.claimant_full_name} onChange={(e) => setClaimForm((p) => ({ ...p, claimant_full_name: e.target.value }))} required minLength={3} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">Tipo de documento *</span>
                <select className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={claimForm.claimant_document_type} onChange={(e) => setClaimForm((p) => ({ ...p, claimant_document_type: e.target.value as ClaimantDocumentType }))}>
                  <option value="dni">DNI</option>
                  <option value="codigo_universitario">Código universitario</option>
                </select>
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">N° de documento / código *</span>
                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={claimForm.claimant_document_number} onChange={(e) => setClaimForm((p) => ({ ...p, claimant_document_number: e.target.value }))} required minLength={6} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">Teléfono</span>
                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={claimForm.claimant_phone} onChange={(e) => setClaimForm((p) => ({ ...p, claimant_phone: e.target.value }))} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">Correo</span>
                <input type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={claimForm.claimant_email} onChange={(e) => setClaimForm((p) => ({ ...p, claimant_email: e.target.value }))} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">Rol del reclamante</span>
                <select className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={claimForm.claimant_role} onChange={(e) => setClaimForm((p) => ({ ...p, claimant_role: e.target.value as ClaimForm['claimant_role'] }))}>
                  <option value="">Seleccionar</option>
                  <option value="estudiante">Estudiante</option>
                  <option value="docente">Docente</option>
                  <option value="personal">Personal</option>
                  <option value="externo">Externo</option>
                </select>
              </label>
              <label className="text-sm md:col-span-2">
                <span className="mb-1 block font-medium text-slate-700">Observaciones de validación</span>
                <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" rows={3} value={claimForm.verification_notes} onChange={(e) => setClaimForm((p) => ({ ...p, verification_notes: e.target.value }))} placeholder="Se validó identidad con DNI físico, etc." />
              </label>
              <div className="md:col-span-2 flex items-center justify-end gap-2 pt-2">
                <button type="button" disabled={savingClaim} onClick={() => setClaimingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">Cancelar</button>
                <button type="submit" disabled={savingClaim} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60">{savingClaim ? 'Guardando...' : 'Confirmar entrega'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewClaimItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setViewClaimItem(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Auditoría de entrega</h3>
                <p className="text-sm text-slate-500">{viewClaimItem.title}</p>
              </div>
              <button onClick={() => setViewClaimItem(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">Cerrar</button>
            </div>
            {loadingClaim && <p className="text-sm text-slate-500">Cargando...</p>}
            {!loadingClaim && !viewClaim && <p className="text-sm text-slate-500">No se encontró registro de reclamo para este objeto.</p>}
            {viewClaim && (
              <div className="space-y-2 text-sm">
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3">
                  <p className="text-slate-500">Reclamante</p><p className="font-medium text-slate-900">{viewClaim.claimant_full_name}</p>
                  <p className="text-slate-500">Documento</p><p className="text-slate-900">{viewClaim.claimant_document_type}: {viewClaim.claimant_document_number}</p>
                  <p className="text-slate-500">Teléfono</p><p className="text-slate-900">{viewClaim.claimant_phone || '-'}</p>
                  <p className="text-slate-500">Correo</p><p className="text-slate-900">{viewClaim.claimant_email || '-'}</p>
                  <p className="text-slate-500">Rol</p><p className="text-slate-900 capitalize">{viewClaim.claimant_role || '-'}</p>
                  <p className="text-slate-500">Fecha entrega</p><p className="text-slate-900">{new Date(viewClaim.delivered_at).toLocaleString('es-PE')}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-slate-500">Observaciones</p>
                  <p className="mt-1 text-slate-900 whitespace-pre-wrap">{viewClaim.verification_notes || '-'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


