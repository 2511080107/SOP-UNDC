import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { createReport } from '../services/reports.service';
import { listCategories, listLocations } from '@/features/catalog/services/reference.service';
import type { Category, Location } from '@/types/domain';
import type { ContactRole, ReportType } from '@/types/enums';
import { ROUTES } from '@/lib/constants';

export function NewReportPage() {
  const { user, profile, refreshProfile } = useAuth();
  const nav = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [reportType, setReportType] = useState<ReportType>('perdido');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactCode, setContactCode] = useState('');
  const [contactDni, setContactDni] = useState('');
  const [contactRole, setContactRole] = useState<ContactRole>('estudiante');

  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [cats, locs] = await Promise.all([listCategories(), listLocations()]);
        setCategories(cats);
        setLocations(locs);
        if (cats.length === 0 || locs.length === 0) {
          setCatalogError('No hay categorías/ubicaciones disponibles. Ejecuta el seed SQL en Supabase.');
        }
      } catch (e) {
        setCatalogError(e instanceof Error ? e.message : 'No se pudieron cargar categorías/ubicaciones.');
      }
    };
    void loadRefs();
  }, []);

  useEffect(() => {
    if (profile) {
      setContactName((v) => v || profile.full_name || '');
      setContactEmail((v) => v || profile.email || '');
      setContactPhone((v) => v || profile.phone || '');
      setContactCode((v) => v || profile.university_code || '');
      setContactDni((v) => v || profile.dni || '');
    } else if (user) {
      setContactEmail((v) => v || user.email || '');
      const metaName = (user.user_metadata?.full_name as string | undefined) ?? '';
      setContactName((v) => v || metaName);
    }
  }, [profile, user]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setOk(null);
    if (!categoryId || !locationId) {
      setError('Selecciona categoría y ubicación.');
      return;
    }
    setLoading(true);
    try {
      await createReport(
        {
          title: title.trim(),
          description: description.trim(),
          category_id: categoryId,
          location_id: locationId,
          report_type: reportType,
          event_date: eventDate,
          event_time: eventTime || undefined,
          image_file: imageFile,
          contact_name: contactName.trim(),
          contact_email: contactEmail.trim(),
          contact_phone: contactPhone.trim() || undefined,
          contact_university_code: contactCode.trim() || undefined,
          contact_dni: contactDni.trim() || undefined,
          contact_role: contactRole,
        },
        user.id,
        user.email,
        (user.user_metadata?.full_name as string | undefined) ?? contactName,
      );
      await refreshProfile();
      setOk('Reporte registrado correctamente.');
      setTimeout(() => nav(ROUTES.myReports), 900);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo registrar el reporte.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Reportar objeto</h2>
        <p className="text-sm text-slate-500">Registra un objeto perdido o encontrado. El reporte se crea en estado "perdido".</p>
      </div>

      {catalogError && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{catalogError}</div>}

      <form onSubmit={onSubmit} className="space-y-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Datos del objeto</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">Título *</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} placeholder="Ej. Mochila negra, DNI, laptop..." />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Tipo de reporte *</span>
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={reportType} onChange={(e) => setReportType(e.target.value as ReportType)}>
                <option value="perdido">Perdido</option>
                <option value="encontrado">Encontrado</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Categoría *</span>
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                <option value="">Seleccionar</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Ubicación en campus *</span>
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={locationId} onChange={(e) => setLocationId(e.target.value)} required>
                <option value="">Seleccionar</option>
                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}{l.campus ? ` (${l.campus})` : ''}</option>)}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Fecha aproximada *</span>
              <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Hora aproximada</span>
              <input type="time" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={eventTime} onChange={(e) => setEventTime(e.target.value)} />
            </label>
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">Descripción detallada *</span>
              <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required minLength={10} placeholder="Color, marca, características, dónde se perdió/encontró..." />
            </label>
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">Imagen referencial</span>
              <input type="file" accept="image/*" className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
              <span className="mt-1 block text-xs text-slate-500">JPG/PNG/WebP. Se sube a Supabase Storage.</span>
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Datos del reportante</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block font-medium text-slate-700">Nombres completos *</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={contactName} onChange={(e) => setContactName(e.target.value)} required />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Correo institucional *</span>
              <input type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} required placeholder="usuario@undc.edu.pe" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Teléfono</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Código universitario / DNI</span>
              <div className="grid grid-cols-2 gap-2">
                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={contactCode} onChange={(e) => setContactCode(e.target.value)} placeholder="Código" />
                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={contactDni} onChange={(e) => setContactDni(e.target.value)} placeholder="DNI" />
              </div>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Rol en la universidad *</span>
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" value={contactRole} onChange={(e) => setContactRole(e.target.value as ContactRole)}>
                <option value="estudiante">Estudiante</option>
                <option value="docente">Docente</option>
                <option value="personal">Personal</option>
              </select>
            </label>
          </div>
        </section>

        {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {ok && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{ok}</p>}

        <div className="flex items-center gap-3">
          <button disabled={loading} className="rounded-lg bg-blue-700 px-5 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60">
            {loading ? 'Registrando...' : 'Registrar reporte'}
          </button>
          <button type="button" onClick={() => nav(ROUTES.catalog)} className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50">Cancelar</button>
        </div>
      </form>
    </div>
  );
}

