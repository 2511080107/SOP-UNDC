import { useEffect, useState } from 'react';
import { listPublicItems } from '../services/items.service';
import { listCategories, listLocations } from '../services/reference.service';
import type { LostItem, Category, Location } from '@/types/domain';
import type { ItemFiltersDTO } from '@/types/dto';
import { formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UNDC_BRAND } from '@/lib/brand';

const initialFilters: ItemFiltersDTO = { q: '', category_id: '', location_id: '', date_from: '', date_to: '' };

export function CatalogPage() {
  const [items, setItems] = useState<LostItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [filters, setFilters] = useState<ItemFiltersDTO>(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refError, setRefError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LostItem | null>(null);

  const load = async (f: ItemFiltersDTO) => {
    setLoading(true);
    setError(null);
    try {
      const data = await listPublicItems({
        q: f.q || undefined,
        category_id: f.category_id || undefined,
        location_id: f.location_id || undefined,
        date_from: f.date_from || undefined,
        date_to: f.date_to || undefined,
      });
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el catálogo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(initialFilters);
    const loadRefs = async () => {
      try {
        const [cats, locs] = await Promise.all([listCategories(), listLocations()]);
        setCategories(cats);
        setLocations(locs);
        if (cats.length === 0 || locs.length === 0) {
          setRefError('No hay categorías/ubicaciones cargadas. Ejecuta el seed SQL en Supabase.');
        }
      } catch (e) {
        setRefError(e instanceof Error ? e.message : 'No se pudieron cargar categorías/ubicaciones.');
      }
    };
    void loadRefs();
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void load(filters);
  };

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Sin categoría';
  const locationName = (id: string) => locations.find((l) => l.id === id)?.name ?? 'Sin ubicación';

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-800 via-blue-700 to-blue-900 p-5 text-white shadow-card">
        <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute right-16 top-8 h-16 w-16 rounded-full bg-yellow-300/20" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1 shadow-sm ring-1 ring-white/30">
              <img
                src={UNDC_BRAND.logoMark}
                alt={`Escudo ${UNDC_BRAND.shortName}`}
                className="h-full w-full object-contain"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">{UNDC_BRAND.name}</p>
              <h2 className="mt-1 text-2xl font-bold text-white">Catálogo de objetos</h2>
              <p className="mt-1 text-sm text-blue-100/90">Objetos reportados como perdidos o en custodia en la UNDC.</p>
            </div>
          </div>
          <div className="hidden shrink-0 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-right backdrop-blur-sm sm:block">
            <p className="text-xs text-blue-100">Sistema institucional</p>
            <p className="text-sm font-semibold text-white">{UNDC_BRAND.location}</p>
          </div>
        </div>
      </div>

      {refError && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{refError}</div>}

      <form onSubmit={onSubmit} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card md:grid-cols-5">
        <input
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 md:col-span-2"
          placeholder="Buscar por título o descripción"
          value={filters.q ?? ''}
          onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
        />
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={filters.category_id ?? ''} onChange={(e) => setFilters((p) => ({ ...p, category_id: e.target.value }))}>
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={filters.location_id ?? ''} onChange={(e) => setFilters((p) => ({ ...p, location_id: e.target.value }))}>
          <option value="">Todas las ubicaciones</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <div className="flex gap-2">
          <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={filters.date_from ?? ''} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} />
        </div>
        <div className="flex gap-2 md:col-span-5">
          <input type="date" className="max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" value={filters.date_to ?? ''} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} />
          <button type="submit" className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">Filtrar</button>
          <button type="button" onClick={() => { setFilters(initialFilters); void load(initialFilters); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Limpiar</button>
        </div>
      </form>

      {loading && <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">Cargando objetos...</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">No hay objetos para mostrar.</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <button key={item.id} onClick={() => setSelected(item)} className="overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-card transition hover:border-blue-200">
            <div className="flex h-44 items-center justify-center bg-slate-100 text-slate-400">
              {item.image_url ? <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" /> : <span>Sin imagen</span>}
            </div>
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <StatusBadge status={item.status} />
              </div>
              <p className="line-clamp-2 text-sm text-slate-600">{item.description}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>{categoryName(item.category_id)}</span>
                <span>{locationName(item.location_id)}</span>
                <span>{formatDate(item.event_date)}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setSelected(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{selected.title}</h3>
                <p className="text-sm text-slate-500">{categoryName(selected.category_id)} · {locationName(selected.location_id)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">Cerrar</button>
            </div>
            {selected.image_url && <img src={selected.image_url} alt={selected.title} className="mt-4 max-h-72 w-full rounded-xl object-cover bg-slate-100" />}
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2"><StatusBadge status={selected.status} /><span className="text-sm text-slate-500">Reportado el {formatDate(selected.created_at)}</span></div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{selected.description}</p>
              <div className="grid gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
                <p><span className="font-medium text-slate-700">Tipo:</span> {selected.report_type === 'perdido' ? 'Perdido' : 'Encontrado'}</p>
                <p><span className="font-medium text-slate-700">Fecha del suceso:</span> {formatDate(selected.event_date)}{selected.event_time ? ` ${selected.event_time.slice(0,5)}` : ''}</p>
                <p><span className="font-medium text-slate-700">Ubicación:</span> {locationName(selected.location_id)}</p>
                <p><span className="font-medium text-slate-700">Estado:</span> {selected.status}</p>
              </div>
              <p className="text-xs text-slate-500">Para reclamar este objeto, acércate a la Oficina de Bienestar Universitario / Seguridad UNDC con tu identificación.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
