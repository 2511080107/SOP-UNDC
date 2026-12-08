# Sistema Web de Gestión de Objetos Perdidos - UNDC

Aplicación web para registrar, consultar y gestionar objetos perdidos/encontrados en la Universidad Nacional de Cañete.

## Stack
- React + TypeScript (Vite)
- Tailwind CSS
- Lucide React
- Supabase (Auth, PostgreSQL, Storage, Realtime)

## Configuración
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear `.env` basado en `.env.example` con las credenciales de Supabase.
3. Ejecutar en Supabase SQL Editor:
   - `supabase/migrations/20261208_000001_init_objetos_perdidos.sql`
   - `supabase/seed.sql`
4. Iniciar app:
   ```bash
   npm run dev
   ```

## Roles y acceso
- Registro/login con Supabase Auth (`/login`, `/register`).
- Usuario (`usuario`): ver catálogo, reportar objeto, ver "Mis reportes" y notificaciones.
- Admin (`admin`): dashboard, gestión de objetos, cambio de estado y registro de entrega/reclamo.
- Para promover admin:
  ```sql
  update public.profiles set role = 'admin' where email = 'correo@undc.edu.pe';
  ```

## Funcionalidades implementadas
- Catálogo público con búsqueda y filtros (categoría, ubicación, rango de fecha) + detalle modal.
- Registro de objeto perdido/encontrado con imagen (Supabase Storage) y datos de contacto.
- Mis reportes con estado en tiempo real (Supabase Realtime).
- Dashboard admin con métricas (total, pendientes/en custodia, reclamados, tasa de recuperación).
- Gestión admin con filtros, actualización de estado y modal de entrega con auditoría en `claims`.
- Notificaciones por cambio de estado (trigger SQL + campana realtime en UI).

## Estructura
- `src/features/*`: módulos por dominio (auth, catalog, reports, admin, notifications).
- `src/components/*`: layout y componentes UI reutilizables.
- `src/lib/supabase/*`: cliente y tipos.
- `supabase/`: migración SQL y seed.
- `PLANIFICACION_PROYECTO.md`: planificación (Etapas 1-2).

## Notas de seguridad
- RLS habilitado en tablas de negocio; acceso crítico reforzado en BD (no solo frontend).
- Solo admin puede registrar reclamos/entregas (validado en trigger + políticas RLS).
- No exponer `service_role` en frontend; usar solo `VITE_SUPABASE_ANON_KEY`.
