# Planificación del Proyecto
## Sistema Web de Gestión de Objetos Perdidos - UNDC

**Stack:** React + TypeScript (Vite) — Tailwind CSS — Lucide React — Supabase (Auth, PostgreSQL, Storage, Realtime)  
**Fecha de planificación:** 2026-12-08  
**Estado:** Etapas 1 y 2 completadas (diseño). Base frontend inicial y branding UNDC (logos) integrados. Pendiente confirmación para Etapa 3.

---

## Nota de contexto
- Existe una base inicial del proyecto (Vite + React + TS + Tailwind + estructura por features). Esta planificación guía la implementación/ordenamiento desde la Etapa 3 en adelante.

---

# Etapa 1 — Arquitectura del Sistema y Estructura de Carpetas

## 1. Objetivos de arquitectura
- **Modular y por dominio:** separar UI, lógica de negocio, acceso a datos y tipos.
- **Tipado estricto:** TypeScript `strict`, DTOs/entidades compartidas, sin `any`.
- **BaaS-first seguro:** Supabase (Auth/Postgres/Storage/Realtime) como única fuente de verdad; reglas críticas reforzadas con RLS (no solo en frontend).
- **Roles claros:** `usuario` y `admin` con protección en ruta, UI y base de datos.
- **Escalable:** servicios por recurso, hooks por caso de uso, componentes reutilizables.

## 2. Estructura de carpetas propuesta (Vite + React + TS)
```txt
proyecto-fstack/
├─ public/
├─ supabase/
│  ├─ migrations/                 # SQL versionado (Etapa 3+)
│  └─ seed.sql                    # categorías/ubicaciones iniciales
├─ src/
│  ├─ app/
│  │  ├─ App.tsx                  # composición raíz
│  │  ├─ router.tsx               # rutas + guards por rol
│  │  └─ providers.tsx            # AuthProvider, Query/Toasts (si aplica)
│  ├─ assets/
│  ├─ components/
│  │  ├─ ui/                      # Button, Input, Select, Modal, Badge, Table, Pagination, Spinner, EmptyState
│  │  ├─ layout/                  # AppLayout, Sidebar, Topbar, MobileNav, ProtectedRoute
│  │  ├─ feedback/                # Alert, Toast, ConfirmDialog
│  │  └─ charts/                  # KPI cards / mini charts (dashboard)
│  ├─ features/
│  │  ├─ auth/
│  │  │  ├─ pages/                # Login, Register, ForgotPassword
│  │  │  ├─ components/           # AuthForm
│  │  │  ├─ hooks/                # useAuth, useSession
│  │  │  └─ services/             # auth.service.ts
│  │  ├─ catalog/
│  │  │  ├─ pages/                # CatalogPage (público/usuario)
│  │  │  ├─ components/           # ItemCard, ItemFilters, ItemDetailModal
│  │  │  ├─ hooks/                # useItems, useItemFilters
│  │  │  └─ services/             # items.service.ts
│  │  ├─ reports/
│  │  │  ├─ pages/                # MyReportsPage, NewReportPage
│  │  │  ├─ components/           # ReportForm, ImageUploader
│  │  │  ├─ hooks/                # useCreateReport, useMyReports
│  │  │  └─ services/             # reports.service.ts, storage.service.ts
│  │  ├─ admin/
│  │  │  ├─ pages/                # AdminDashboardPage, AdminItemsPage
│  │  │  ├─ components/           # KpiGrid, ItemsTable, ClaimModal, ClaimAuditPanel
│  │  │  ├─ hooks/                # useAdminMetrics, useAdminItems, useClaimItem
│  │  │  └─ services/             # admin-items.service.ts, claims.service.ts
│  │  └─ notifications/
│  │     ├─ components/           # NotificationBell, NotificationList
│  │     ├─ hooks/                # useNotifications, useRealtimeNotifications
│  │     └─ services/             # notifications.service.ts
│  ├─ lib/
│  │  ├─ supabase/
│  │  │  ├─ client.ts             # createClient (env)
│  │  │  └─ database.types.ts     # tipos generados/definidos de DB
│  │  ├─ brand.ts                 # identidad institucional UNDC (logos/nombre)
│  │  ├─ constants.ts             # estados, roles, rutas, buckets
│  │  ├─ env.ts                   # validación de VITE_SUPABASE_*
│  │  └─ utils.ts                 # formatDate, cn, helpers
│  ├─ hooks/                      # useDebounce, usePagination, useDisclosure (genéricos)
│  ├─ types/
│  │  ├─ domain.ts                # Profile, Item, Claim, Notification, Category, Location
│  │  ├─ dto.ts                   # CreateReportDTO, ClaimItemDTO, FiltersDTO
│  │  └─ enums.ts                 # UserRole, ItemStatus, ReportType
│  ├─ styles/
│  │  └─ index.css                # Tailwind base + tokens
│  ├─ main.tsx
│  └─ vite-env.d.ts
├─ .env.example                   # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├─ index.html
├─ package.json
├─ tailwind.config.ts
├─ tsconfig.json
└─ README.md
```

## 3. Capas y responsabilidades
- `features/*/pages`: orquestación de pantalla (compone UI + hooks).
- `features/*/components`: UI específica del dominio (sin llamadas directas a Supabase).
- `features/*/hooks`: casos de uso/estado (carga, mutación, realtime, errores).
- `features/*/services`: acceso a datos Supabase (queries/mutations/storage). Única capa que conoce tablas/buckets.
- `lib/supabase`: cliente y tipos DB.
- `types`: contratos de dominio/DTO/enums compartidos.
- `components/ui`: piezas agnósticas reutilizables (design system base).

## 4. Flujo de datos (regla)
`Page -> Hook (caso de uso) -> Service (Supabase) -> Postgres/Storage/Realtime`
- La UI nunca construye queries SQL/Supabase inline.
- Validación en formulario (cliente) + constraints/RLS (servidor/DB) como fuente de verdad.
- Errores normalizados en hooks (`loading/error/data`) para estados de UI consistentes.

## 5. Ruteo y control de acceso
- **Público:** `/login`, `/register`, `/catalogo` (lectura de ítems visibles).
- **Usuario autenticado (`usuario`/`admin`):** `/reportar`, `/mis-reportes`, `/notificaciones`.
- **Solo admin:** `/admin`, `/admin/objetos` (gestión, reclamo/entrega).
- `ProtectedRoute`: verifica sesión + rol (desde `profiles.role`); redirige si no autorizado.
- `AuthProvider`: hidrata sesión, escucha `onAuthStateChange`, expone `user/profile/role/signOut`.

## 6. Módulos funcionales clave
- **Auth/Roles:** registro/login Supabase Auth; perfil en `profiles` (trigger al crear `auth.users`).
- **Catálogo:** listado con filtros (categoría, fecha, ubicación, texto), paginación, detalle modal.
- **Reporte de objeto:** formulario (objeto + datos reportante), upload de imagen a Storage, crea registro `status='perdido'` (o `en_custodia` según tipo).
- **Admin:** KPIs, tabla con filtros avanzados, cambio de estado, modal de reclamo con datos obligatorios del reclamante.
- **Notificaciones/Realtime:** suscripción a cambios de `lost_items`/`notifications`; campana en Topbar y actualización en vivo.

## 7. Convenciones técnicas
- Nombres: `kebab-case` archivos, `PascalCase` componentes/tipos, `camelCase` funciones.
- Estados centralizados en `enums.ts` (evita strings mágicos).
- Manejo de imágenes: bucket `lost-items` (`items/{itemId}/{uuid}.{ext}`), URL pública/firmada según política.
- Fechas en ISO (DB `timestamptz`); formateo solo en UI.
- Sin comentarios innecesarios; código autoexplicativo y pequeño.

## 8. Identidad visual institucional (UNDC)
- **Fuente de marca centralizada:** `src/lib/brand.ts` (nombre oficial, sigla, sede Lima-Perú y URLs de logos oficiales UNDC).
- **Logos usados (oficiales undc.edu.pe):** escudo/isotipo para sidebar, header móvil, login/registro y banner; favicon institucional en `index.html`.
- **Aplicación en UI:** `AppLayout` (sidebar/header/footer con identidad UNDC), `LoginPage`/`RegisterPage` (encabezado institucional con escudo), `CatalogPage` (banner hero institucional).
- **Criterio:** uso sobrio y consistente (no decorativo excesivo), con buen contraste y reconocimiento claro de la Universidad Nacional de Cañete.

---

# Etapa 2 — Modelo Entidad-Relación (MER) y Diccionario de Datos

## 1. MER (relaciones)
```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1 (id = auth.users.id)"
    PROFILES ||--o{ LOST_ITEMS : "reporta (reported_by)"
    CATEGORIES ||--o{ LOST_ITEMS : "clasifica"
    LOCATIONS ||--o{ LOST_ITEMS : "ocurre en"
    LOST_ITEMS ||--o{ CLAIMS : "tiene entregas/reclamos (historial)"
    LOST_ITEMS ||--o{ NOTIFICATIONS : "genera"
    PROFILES ||--o{ NOTIFICATIONS : "recibe (recipient_id)"
    PROFILES ||--o{ CLAIMS : "registra entrega (delivered_by)"

    PROFILES {
      uuid id PK
      text full_name
      text email
      text role
    }
    CATEGORIES {
      uuid id PK
      text name
    }
    LOCATIONS {
      uuid id PK
      text name
    }
    LOST_ITEMS {
      uuid id PK
      uuid reported_by FK
      uuid category_id FK
      uuid location_id FK
      text title
      text status
      text report_type
    }
    CLAIMS {
      uuid id PK
      uuid item_id FK
      uuid delivered_by FK
      text claimant_full_name
      text claimant_document
      timestamptz delivered_at
    }
    NOTIFICATIONS {
      uuid id PK
      uuid recipient_id FK
      uuid item_id FK
      text type
      boolean is_read
    }
```

**Cardinalidades / decisiones:**
- `profiles` 1:1 con `auth.users` (misma PK `id`).
- `lost_items` N:1 con `profiles/categories/locations`.
- `claims` N:1 con `lost_items` (permite auditoría/historial; la entrega vigente es la más reciente; regla de negocio: solo 1 reclamo activo por ítem).
- `notifications` N:1 con `profiles` y N:1 opcional con `lost_items`.
- `categories` y `locations` se normalizan para filtros consistentes (evita texto libre inconsistente).

## 2. Diccionario de datos

### 2.1 `profiles` (extiende auth.users)
| Campo | Tipo | Nulo | Restricción/Default | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK, FK -> `auth.users(id)` ON DELETE CASCADE | ID de usuario (igual a Auth) |
| full_name | text | No |  | Nombre completo |
| email | text | No | UNIQUE | Correo (preferente `@undc.edu.pe`) |
| phone | text | Sí |  | Teléfono de contacto |
| university_code | text | Sí | UNIQUE (cuando no null) | Código universitario |
| dni | text | Sí | UNIQUE (cuando no null) | DNI |
| role | text | No | CHECK (`usuario`,`admin`), DEFAULT `usuario` | Rol de acceso |
| avatar_url | text | Sí |  | Foto de perfil opcional |
| created_at | timestamptz | No | DEFAULT `now()` | Creación |
| updated_at | timestamptz | No | DEFAULT `now()` | Actualización (trigger) |

### 2.2 `categories`
| Campo | Tipo | Nulo | Restricción/Default | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK DEFAULT `gen_random_uuid()` | ID |
| name | text | No | UNIQUE | Electrónicos, Documentos, Indumentaria, Útiles, Otros |
| slug | text | No | UNIQUE | Clave estable para filtros |
| is_active | boolean | No | DEFAULT true | Disponible en formularios |
| created_at | timestamptz | No | DEFAULT `now()` | Creación |

### 2.3 `locations` (sedes/lugares UNDC)
| Campo | Tipo | Nulo | Restricción/Default | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK DEFAULT `gen_random_uuid()` | ID |
| name | text | No | UNIQUE | Ej. Pabellón A, Biblioteca, Cafetería, Sede San Luis |
| campus | text | Sí |  | Sede/campus (si aplica) |
| is_active | boolean | No | DEFAULT true | Disponible en formularios |
| created_at | timestamptz | No | DEFAULT `now()` | Creación |

### 2.4 `lost_items` (reporte/objeto)
| Campo | Tipo | Nulo | Restricción/Default | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK DEFAULT `gen_random_uuid()` | ID del reporte |
| reported_by | uuid | No | FK -> `profiles(id)` ON DELETE RESTRICT | Usuario que reporta |
| category_id | uuid | No | FK -> `categories(id)` ON DELETE RESTRICT | Categoría |
| location_id | uuid | No | FK -> `locations(id)` ON DELETE RESTRICT | Lugar UNDC |
| title | text | No |  | Título corto del objeto |
| description | text | No |  | Descripción detallada |
| report_type | text | No | CHECK (`perdido`,`encontrado`) | Tipo de reporte |
| status | text | No | CHECK (`perdido`,`en_custodia`,`reclamado`,`archivado`,`cancelado`) DEFAULT `perdido` | Estado del ciclo de vida |
| event_date | date | No |  | Fecha aprox. pérdida/hallazgo |
| event_time | time | Sí |  | Hora aproximada |
| image_path | text | Sí |  | Ruta en Storage (`lost-items/...`) |
| image_url | text | Sí |  | URL pública/firmada (cache) |
| contact_name | text | No |  | Nombre del reportante (snapshot) |
| contact_email | text | No |  | Correo institucional reportante |
| contact_phone | text | Sí |  | Teléfono reportante |
| contact_university_code | text | Sí |  | Código universitario reportante |
| contact_dni | text | Sí |  | DNI reportante |
| contact_role | text | No | CHECK (`estudiante`,`docente`,`personal`) | Rol en la universidad |
| admin_notes | text | Sí |  | Observaciones internas admin |
| claimed_at | timestamptz | Sí |  | Fecha/hora de entrega (denormalizado para listado) |
| created_at | timestamptz | No | DEFAULT `now()` | Creación |
| updated_at | timestamptz | No | DEFAULT `now()` | Actualización (trigger) |

### 2.5 `claims` (auditoría de reclamo/entrega presencial)
| Campo | Tipo | Nulo | Restricción/Default | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK DEFAULT `gen_random_uuid()` | ID de entrega |
| item_id | uuid | No | FK -> `lost_items(id)` ON DELETE RESTRICT | Objeto entregado |
| delivered_by | uuid | No | FK -> `profiles(id)` ON DELETE RESTRICT | Admin que valida/entrega |
| claimant_full_name | text | No |  | Nombre completo reclamante |
| claimant_document_type | text | No | CHECK (`dni`,`codigo_universitario`) | Tipo documento |
| claimant_document_number | text | No |  | DNI/código reclamante |
| claimant_phone | text | Sí |  | Teléfono reclamante |
| claimant_email | text | Sí |  | Correo reclamante |
| claimant_role | text | Sí | CHECK (`estudiante`,`docente`,`personal`,`externo`) | Rol del reclamante |
| verification_notes | text | Sí |  | Observaciones de validación |
| delivered_at | timestamptz | No | DEFAULT `now()` | Fecha/hora real de entrega |
| created_at | timestamptz | No | DEFAULT `now()` | Registro de auditoría |

### 2.6 `notifications`
| Campo | Tipo | Nulo | Restricción/Default | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK DEFAULT `gen_random_uuid()` | ID |
| recipient_id | uuid | No | FK -> `profiles(id)` ON DELETE CASCADE | Usuario destinatario |
| item_id | uuid | Sí | FK -> `lost_items(id)` ON DELETE CASCADE | Objeto relacionado |
| type | text | No | CHECK (`item_created`,`status_changed`,`item_claimed`,`system`) | Tipo de evento |
| title | text | No |  | Título corto |
| message | text | No |  | Detalle |
| is_read | boolean | No | DEFAULT false | Leído/no leído |
| metadata | jsonb | Sí | DEFAULT `'{}'::jsonb` | Datos extra (estado anterior/nuevo) |
| created_at | timestamptz | No | DEFAULT `now()` | Creación |

## 3. Índices, integridad y reglas (diseño)
- **Índices:** `lost_items(status)`, `lost_items(category_id)`, `lost_items(location_id)`, `lost_items(created_at desc)`, `lost_items(event_date desc)`, `lost_items(reported_by)`, `notifications(recipient_id, is_read, created_at desc)`, índice de texto (o `pg_trgm` + `ILIKE`) sobre `lost_items(title, description)`.
- **Integridad:** FKs en todas las relaciones; `ON DELETE RESTRICT` en entidades de negocio/auditoría (`lost_items`, `claims`) para preservar trazabilidad; `CASCADE` solo donde corresponde (`profiles` <- `auth.users`, notificaciones huérfanas).
- **Checks:** estados/roles/tipos limitados a valores válidos.
- **Triggers (Etapa 3):** `set_updated_at` en `profiles/lost_items`; `handle_new_user` crea `profiles` al insertar en `auth.users`; trigger de negocio para que al insertar `claim` se fuerce `lost_items.status='reclamado'` + `claimed_at`; trigger de notificación al cambiar estado.
- **RLS (Etapa 3):** lectura catálogo según política (público/autenticado), creación por usuario autenticado dueño, actualización de estado/claims solo `admin`, lectura de `claims` solo `admin` (o dueño del ítem según se defina).

## 4. Mapeo de reglas de negocio -> modelo
- Registro nuevo: `lost_items.status` default `perdido` + `report_type` (`perdido`/`encontrado`).
- Datos del objeto y reportante: capturados en `lost_items` (snapshot de contacto) + referencia a `profiles`.
- Reclamo presencial: admin crea fila en `claims` (datos obligatorios del reclamante) y actualiza `lost_items` a `reclamado`.
- Auditoría: `claims` conserva quién entregó (`delivered_by`), a quién, cuándo y observaciones.
- Notificaciones en tiempo real: inserciones/updates en `notifications` y cambios en `lost_items` consumidos vía Supabase Realtime.

---

# Etapa 3 — Script SQL Completo para Supabase (pendiente)
**Entregables previstos:** extensión/funciones base, tablas, FKs, checks, índices, triggers (`updated_at`, creación de perfil, reclamo->estado, notificación), bucket de Storage `lost-items` y políticas RLS por rol/tabla, seed de `categories` y `locations`.

# Etapa 4 — Configuración de Auth, Roles y Conexión Supabase (pendiente)
**Entregables previstos:** `client.ts`, tipado DB, `AuthProvider`, protección de rutas por rol, manejo de sesión/perfil, `.env.example`.

# Etapa 5 — Diseño Visual Base y Sistema de Componentes UI (parcial)
**Entregables previstos:** layout (Sidebar/Topbar responsive), componentes UI reutilizables, tokens Tailwind, badges de estado, tarjetas KPI, tablas/modales base.  
**Avance:** layout base responsive con identidad UNDC (escudo/logo), banner institucional en catálogo, pantallas de login/registro con branding, favicon/tema y footer institucional.

# Etapa 6 — Implementación Funcional por Rol (pendiente)
**Entregables previstos:** catálogo + filtros + registro de objeto con imagen; panel admin con KPIs, tabla avanzada, modal de reclamo/entrega, auditoría y suscripciones Realtime.

# Etapa 7 — Pruebas, Validaciones y Optimización (pendiente)
**Entregables previstos:** validaciones de formularios, manejo de errores/estados de carga/vacíos, paginación, revisión RLS, pruebas manuales de flujo completo y ajustes de rendimiento.

---

## Definiciones acordadas (resumen)
- Roles: `usuario`, `admin`.
- Estados de objeto: `perdido`, `en_custodia`, `reclamado`, `archivado`, `cancelado`.
- Reporte nuevo: estado inicial `perdido` (o `en_custodia` según flujo de hallazgo definido en implementación).
- Reclamo: solo admin, con registro obligatorio de datos del reclamante en `claims`.
- Seguridad: RLS como control efectivo de acceso; frontend como refuerzo UX.

## Siguiente paso
Confirmar con **“avanza a Etapa 3”** para generar el script SQL completo y ejecutable en Supabase.
