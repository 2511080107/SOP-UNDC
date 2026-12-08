import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PackageSearch, PlusCircle, ClipboardList, LogOut, Menu, X } from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import { UNDC_BRAND } from '@/lib/brand';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { signOut } from '@/features/auth/services/auth.service';
import { hasSupabaseEnv } from '@/lib/env';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';

const linkBase = 'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
const linkActive = 'bg-blue-50 text-blue-800 border-l-4 border-yellow-400 pl-2';
const linkIdle = 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-l-4 border-transparent pl-2';

export function AppLayout() {
  const { profile, user } = useAuth();
  const nav = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = profile?.role === 'admin';

  const handleSignOut = async () => {
    await signOut();
    nav(ROUTES.login);
  };

  const closeMobile = () => setMobileOpen(false);

  const navContent = (
    <>
      <NavLink to={ROUTES.catalog} onClick={closeMobile} className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}>
        <PackageSearch size={18} /> Catálogo
      </NavLink>
      {user && (
        <>
          <NavLink to={ROUTES.report} onClick={closeMobile} className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}>
            <PlusCircle size={18} /> Reportar objeto
          </NavLink>
          <NavLink to={ROUTES.myReports} onClick={closeMobile} className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}>
            <ClipboardList size={18} /> Mis reportes
          </NavLink>
        </>
      )}
      {isAdmin && (
        <>
          <div className="my-3 border-t border-slate-100" />
          <p className="px-3 pb-1 text-xs font-semibold uppercase text-slate-400">Administración</p>
          <NavLink to={ROUTES.admin} end onClick={closeMobile} className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to={ROUTES.adminItems} onClick={closeMobile} className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}>
            <PackageSearch size={18} /> Gestión de objetos
          </NavLink>
        </>
      )}
    </>
  );

  const brandBlock = (
    <div className="mb-8 border-b border-slate-100 px-2 pb-5">
      <div className="flex items-center gap-3">
        <img
          src={UNDC_BRAND.logoMark}
          alt={`Escudo ${UNDC_BRAND.shortName}`}
          className="h-12 w-12 rounded-full border border-slate-200 bg-white object-contain p-0.5"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{UNDC_BRAND.shortName}</p>
          <h1 className="text-lg font-bold leading-tight text-slate-900">Objetos Perdidos</h1>
          <p className="mt-0.5 text-[11px] text-slate-500">Universidad Nacional de Cañete</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {!hasSupabaseEnv && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-800">
          Configura <code className="font-mono">.env</code> con <code className="font-mono">VITE_SUPABASE_URL</code> y <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> para conectar Supabase.
        </div>
      )}
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r border-slate-200 bg-white p-4 md:flex md:flex-col">
          {brandBlock}
          <nav className="flex flex-1 flex-col gap-1">{navContent}</nav>
          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <button onClick={() => void handleSignOut()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                <LogOut size={18} /> Cerrar sesión
              </button>
            ) : (
              <NavLink to={ROUTES.login} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50">
                Iniciar sesión
              </NavLink>
            )}
            <p className="mt-4 px-3 text-[11px] leading-relaxed text-slate-400">UNDC · San Vicente de Cañete, Lima - Perú</p>
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 bg-slate-900/40 md:hidden" onClick={closeMobile}>
            <aside className="h-full w-72 bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-6 flex items-start justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={UNDC_BRAND.logoMark}
                    alt={`Escudo ${UNDC_BRAND.shortName}`}
                    className="h-11 w-11 rounded-full border border-slate-200 bg-white object-contain p-0.5"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{UNDC_BRAND.shortName}</p>
                    <h1 className="text-base font-bold leading-tight text-slate-900">Objetos Perdidos</h1>
                  </div>
                </div>
                <button onClick={closeMobile} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
              </div>
              <nav className="flex flex-col gap-1">{navContent}</nav>
              {user ? (
                <button onClick={() => { closeMobile(); void handleSignOut(); }} className="mt-6 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                  <LogOut size={18} /> Cerrar sesión
                </button>
              ) : (
                <NavLink to={ROUTES.login} onClick={closeMobile} className="mt-6 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50">
                  Iniciar sesión
                </NavLink>
              )}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-6">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Abrir menú">
                <Menu size={20} />
              </button>
              <img
                src={UNDC_BRAND.logoMark}
                alt={`Escudo ${UNDC_BRAND.shortName}`}
                className="hidden h-9 w-9 rounded-full border border-slate-200 bg-white object-contain p-0.5 sm:block md:hidden"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-sm font-medium text-slate-900">{profile?.full_name ?? (user ? 'Usuario' : 'Invitado')}</p>
                <p className="text-xs text-slate-500">{profile?.role === 'admin' ? 'Administrador' : user ? 'Usuario' : 'Catálogo público'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NotificationBell />
              <span className="hidden items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                UNDC
              </span>
            </div>
          </header>
          <div className="h-1 w-full bg-gradient-to-r from-blue-700 via-yellow-400 to-emerald-600" />
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
          <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 md:px-6">
            <span className="font-medium text-slate-600">Universidad Nacional de Cañete</span> · Sistema de Objetos Perdidos · Lima, Perú
          </footer>
        </div>
      </div>
    </div>
  );
}
