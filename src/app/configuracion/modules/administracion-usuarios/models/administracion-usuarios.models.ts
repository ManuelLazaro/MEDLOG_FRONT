// Interfaces completas basadas en las entidades del documento
export interface RgUser {
  id?: number;
  username: string;
  nombre: string;
  email: string;
  sociedades?: string[];
  iss?: string;
  userField?: string;
  codigoAcreedor?: string;
  userSap?: string;
  passwordSap?: string;
  primerLogin: boolean;
  passwordTemporal: boolean;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
  permisosGranulares?: UsuarioRolObjetoSociedad[];
  areas:string[];
}

export interface RgPasswordReset {
  id?: number;
  codigo: string;
  email: string;
  username: string;
  usado: boolean;
  fechaCreacion: string;
  fechaExpiracion: string;
}

export interface RoleSistema {
  id?: number;
  codigoRol: TipoRole;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ObjetoSistema {
  id?: number;
  codigoObjeto: TipoObjeto;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Sociedad {
  id?: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface Area {
  codigo: string;
  nombre: string;
}

export interface UsuarioRolObjetoSociedad {
  id?: number;
  todasSociedades: boolean;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
  usuarioUsername: string;
  rolCodigo: string;
  objetoCodigo: string;
  sociedadCodigo?: string;
  rolDescripcion?: string;
  // Relaciones
  usuarioId?: number;
  rolId?: number;
  objetoId?: number;
  sociedadId?: number;
}

export enum TipoRole {
  SX_SOLICITUD_ANTICIPO = 'SX_SOLICITUD_ANTICIPO',
  SX_RENDICION = 'SX_RENDICION',
  SX_REGISTRO_CCH = 'SX_REGISTRO_CCH',
  SX_APROBADOR_ANTICIPO = 'SX_APROBADOR_ANTICIPO',
  SX_APROBADOR_RENDICION = 'SX_APROBADOR_RENDICION'
}

export enum TipoObjeto {
  ERE = 'ERE',
  REE = 'REE',
  APR = 'APR',
  CCH = 'CCH'
}

// Interfaces para operaciones
export interface UsuarioCreateRequest {
  username: string;
  nombre: string;
  email: string;
  sociedad?: string;
  codigoAcreedor?: string;
  userSap?: string;
  passwordSap?: string;
  userField?: string;
  iss?: string;
  areas:string[]
}

export interface UsuarioUpdateRequest {
  nombre?: string;
  email?: string;
  sociedad?: string;
  codigoAcreedor?: string;
  userSap?: string;
  passwordSap?: string;
  userField?: string;
  activo?: boolean;
  primerLogin?: boolean;
  passwordTemporal?: boolean;
  areas:string[]
}

export interface PermisoCreateRequest {
  usuarioId: number;
  rolId: number;
  objetoId: number;
  sociedadId?: number;
  todasSociedades: boolean;
  activo: boolean;
}

// Interfaces para búsqueda avanzada
export interface UsuarioSearchFilters {
  username?: string;
  nombre?: string;
  email?: string;
  sociedad?: string;
  activo?: boolean;
  primerLogin?: boolean;
  passwordTemporal?: boolean;
  fechaCreacionDesde?: string;
  fechaCreacionHasta?: string;
  tienePermisos?: boolean;
  roles?: string[];
  objetos?: string[];
  sociedades?: string[];
}

export interface UsuarioSearchRequest {
  filters: UsuarioSearchFilters;
  pagination: {
    page: number;
    size: number;
  };
  sort: {
    field: string;
    direction: 'ASC' | 'DESC';
  };
}

// Interfaces para validaciones
export interface ValidationResponse {
  available: boolean;
  suggestions?: string[];
}

// Interfaces para operaciones masivas
export interface BulkOperationRequest {
  userIds: number[];
}

export interface BulkOperationResponse {
  processed: number;
  successful: number;
  failed: number;
  errors: Array<{
    userId: number;
    error: string;
  }>;
}

// Interfaces para estadísticas
export interface DashboardStats {
  usuarios: {
    total: number;
    activos: number;
    inactivos: number;
    primerLogin: number;
    passwordTemporal: number;
    createdThisMonth: number;
  };
  permisos: {
    totalAsignaciones: number;
    usuariosConPermisos: number;
    usuariosSinPermisos: number;
    promedioPermisosPorUsuario: number;
  };
  sociedades: {
    total: number;
    activas: number;
    usuariosPorSociedad: Record<string, number>;
  };
  actividad: {
    loginsHoy: number;
    loginsEsteMes: number;
    resetPasswordsHoy: number;
    resetPasswordsEsteMes: number;
  };
}

// Interfaces para auditoría
export interface AuditLog {
  id: number;
  action: string;
  entity: string;
  entityId: number;
  userId: number;
  username: string;
  ipAddress: string;
  details: string;
  timestamp: string;
}

// Interfaces para catálogos
export interface CatalogosResponse {
  roles: RoleSistema[];
  objetos: ObjetoSistema[];
  sociedades: Sociedad[];
  areas:string[]
}

// Constantes para los labels de enums
export const TIPO_ROLE_LABELS: Record<TipoRole, string> = {
  [TipoRole.SX_SOLICITUD_ANTICIPO]: 'Solicitud de Anticipo a Entregas a Rendir y/o Proveedores',
  [TipoRole.SX_RENDICION]: 'Rendición de Entregas a Rendir y/o Reembolso',
  [TipoRole.SX_REGISTRO_CCH]: 'Registro de Caja Chica',
  [TipoRole.SX_APROBADOR_ANTICIPO]: 'Aprobador Anticipo a Entregas a Rendir y/o Proveedores',
  [TipoRole.SX_APROBADOR_RENDICION]: 'Aprobador Rendición a Entregas a Rendir y/o Reembolso'
};

export const TIPO_OBJETO_LABELS: Record<TipoObjeto, string> = {
  [TipoObjeto.ERE]: 'Entregas a Rendir',
  [TipoObjeto.REE]: 'Reembolso',
  [TipoObjeto.APR]: 'Anticipo al Proveedor',
  [TipoObjeto.CCH]: 'Caja Chica'
};
