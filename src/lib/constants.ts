export const ROLES = {
  USER: 'usuario',
  ADMIN: 'admin',
} as const;

export const ITEM_STATUS = {
  LOST: 'perdido',
  IN_CUSTODY: 'en_custodia',
  CLAIMED: 'reclamado',
  ARCHIVED: 'archivado',
  CANCELLED: 'cancelado',
} as const;

export const REPORT_TYPE = {
  LOST: 'perdido',
  FOUND: 'encontrado',
} as const;

export const STORAGE_BUCKETS = {
  LOST_ITEMS: 'lost-items',
} as const;

export const ROUTES = {
  login: '/login',
  register: '/register',
  catalog: '/catalogo',
  report: '/reportar',
  myReports: '/mis-reportes',
  admin: '/admin',
  adminItems: '/admin/objetos',
} as const;
