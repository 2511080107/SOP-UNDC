import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUpWithPassword } from '../services/auth.service';
import { ROUTES } from '@/lib/constants';
import { hasSupabaseEnv } from '@/lib/env';
import { UNDC_BRAND } from '@/lib/brand';

export function RegisterPage() {
  const nav = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasSupabaseEnv) {
      setError('Configura las variables de entorno de Supabase antes de registrarte.');
      return;
    }
    setLoading(true);
    setError(null);
    setOk(null);
    const { error: err } = await signUpWithPassword(email, password, fullName);
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setOk('Cuenta creada. Revisa tu correo si se requiere confirmación, o inicia sesión.');
    setTimeout(() => nav(ROUTES.login), 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-900 via-blue-800 to-slate-900 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <img
            src={UNDC_BRAND.logoMark}
            alt={`Escudo ${UNDC_BRAND.shortName}`}
            className="mx-auto mb-4 h-20 w-20 rounded-full border-4 border-white/20 bg-white object-contain p-1 shadow-lg"
            loading="eager"
            referrerPolicy="no-referrer"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-100">{UNDC_BRAND.name}</p>
          <h1 className="mt-2 text-2xl font-bold">Objetos Perdidos</h1>
          <p className="mt-1 text-sm text-blue-100/90">Sistema institucional · {UNDC_BRAND.location}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white p-6 shadow-2xl">
          <h2 className="text-xl font-bold text-slate-900">Crear cuenta</h2>
          <p className="mt-1 text-sm text-slate-500">Regístrate para reportar objetos perdidos o encontrados.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Nombre completo</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Correo institucional</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="usuario@undc.edu.pe" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Contraseña</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            {ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{ok}</p>}
            <button disabled={loading} className="w-full rounded-lg bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60">
              {loading ? 'Creando...' : 'Registrarme'}
            </button>
          </form>
          <p className="mt-4 text-sm text-slate-600">
            ¿Ya tienes cuenta? <Link className="font-medium text-blue-700 hover:underline" to={ROUTES.login}>Inicia sesión</Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-blue-100/70">© {new Date().getFullYear()} {UNDC_BRAND.shortName} · {UNDC_BRAND.location}</p>
      </div>
    </div>
  );
}
