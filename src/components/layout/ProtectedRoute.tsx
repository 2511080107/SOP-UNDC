import { Navigate, Outlet } from 'react-router-dom';
import type { UserRole } from '@/types/enums';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES } from '@/lib/constants';
import { signOut } from '@/features/auth/services/auth.service';

interface Props {
  roles?: UserRole[];
}

export function ProtectedRoute({ roles }: Props) {
  const { user, profile, loading, refreshProfile } = useAuth();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Cargando...</div>;
  }
  if (!user) {
    return <Navigate to={ROUTES.login} replace />;
  }
  if (roles) {
    if (!profile) {
      return (
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="max-w-md rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
            <p className="font-medium">No se pudo cargar tu perfil.</p>
            <p className="mt-1">Esto suele pasar si falta ejecutar el parche SQL de RLS en Supabase o si tu usuario no tiene fila en <code>profiles</code>.</p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => void refreshProfile()} className="rounded-lg bg-blue-700 px-3 py-2 text-white hover:bg-blue-800">Reintentar</button>
              <button onClick={() => void signOut()} className="rounded-lg border border-amber-300 px-3 py-2 hover:bg-amber-100">Cerrar sesión</button>
            </div>
          </div>
        </div>
      );
    }
    if (!roles.includes(profile.role)) {
      return <Navigate to={ROUTES.catalog} replace />;
    }
  }
  return <Outlet />;
}


