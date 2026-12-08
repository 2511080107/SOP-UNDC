import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { CatalogPage } from '@/features/catalog/pages/CatalogPage';
import { NewReportPage } from '@/features/reports/pages/NewReportPage';
import { MyReportsPage } from '@/features/reports/pages/MyReportsPage';
import { AdminDashboardPage } from '@/features/admin/pages/AdminDashboardPage';
import { AdminItemsPage } from '@/features/admin/pages/AdminItemsPage';
import { ROUTES } from '@/lib/constants';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.register} element={<RegisterPage />} />

        <Route element={<AppLayout />}>
          <Route path={ROUTES.catalog} element={<CatalogPage />} />

          <Route element={<ProtectedRoute roles={['usuario', 'admin']} />}>
            <Route path={ROUTES.report} element={<NewReportPage />} />
            <Route path={ROUTES.myReports} element={<MyReportsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path={ROUTES.admin} element={<AdminDashboardPage />} />
            <Route path={ROUTES.adminItems} element={<AdminItemsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.catalog} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
