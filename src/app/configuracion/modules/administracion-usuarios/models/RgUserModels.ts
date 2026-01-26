// Modelos para la administración de usuarios de Rendición de Gastos (RG)

export interface RgUser {
  id?: number;
  username: string;
  nombre: string;
  email: string;
  sociedad?: string;
  iss?: string;
  userField?: string;
  codigoAcreedor?: string;
  userSap?: string;
  passwordSap?: string;
  primerLogin?: boolean;
  passwordTemporal?: boolean;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
  permisosGranulares?: UsuarioRolObjetoSociedad[];
}

export interface UsuarioRolObjetoSociedad {
  id?: number;
  todasSociedades?: boolean;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
  usuario_username?: string;
  rol_codigo?: string;
  objeto_codigo?: string;
  sociedad_codigo?: string;
  rol_descripcion?: string;
}

export interface RoleSistema {
  id?: number;
  codigoRol: TipoRole;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ObjetoSistema {
  id?: number;
  codigoObjeto: TipoObjeto;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Sociedad {
  id?: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RgPasswordReset {
  id?: number;
  codigo: string;
  email: string;
  username: string;
  usado?: boolean;
  fechaCreacion?: string;
  fechaExpiracion?: string;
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

export const TIPO_ROLE_DESCRIPTIONS = {
  [TipoRole.SX_SOLICITUD_ANTICIPO]: 'Solicitud de Anticipo a Entregas a Rendir y/o Proveedores',
  [TipoRole.SX_RENDICION]: 'Rendición de Entregas a Rendir y/o Reembolso',
  [TipoRole.SX_REGISTRO_CCH]: 'Registro de Caja Chica',
  [TipoRole.SX_APROBADOR_ANTICIPO]: 'Aprobador Anticipo a Entregas a Rendir y/o Proveedores',
  [TipoRole.SX_APROBADOR_RENDICION]: 'Aprobador Rendición a Entregas a Rendir y/o Reembolso'
};

export const TIPO_OBJETO_DESCRIPTIONS = {
  [TipoObjeto.ERE]: 'Entregas a Rendir',
  [TipoObjeto.REE]: 'Reembolso',
  [TipoObjeto.APR]: 'Anticipo al Proveedor',
  [TipoObjeto.CCH]: 'Caja Chica'
};

export interface PermisoGranular {
  rol: TipoRole;
  objeto: TipoObjeto;
  sociedad?: string;
  todasSociedades: boolean;
}

export interface UserFormData extends Omit<RgUser, 'id' | 'createdAt' | 'updatedAt' | 'permisosGranulares'> {
  confirmPassword?: string;
}

export interface UserFilterCriteria {
  search?: string;
  sociedad?: string;
  activo?: boolean;
  primerLogin?: boolean;
  passwordTemporal?: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
