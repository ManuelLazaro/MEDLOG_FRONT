// Modelos para la configuración de liberación y aprobaciones

// Enums del backend
export enum OperadorRegla {
  MAYOR_QUE = 'MAYOR_QUE',
  MENOR_QUE = 'MENOR_QUE',
  MAYOR = 'MAYOR',
  MENOR_IGUAL = 'MENOR_IGUAL',
  ENTRE = 'ENTRE',
  IGUAL = 'IGUAL',
  DIFERENTE = 'DIFERENTE'
}

export enum EstadoInstancia {
  EN_PROCESO = 'EN_PROCESO',
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
  FINALIZADO = 'FINALIZADO'
}

export enum EstadoAprobacion {
  PENDIENTE = 'PENDIENTE',
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO'
}

export enum DecisionTarea {
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
  PENDIENTE = 'PENDIENTE'
}

// Interfaces para las entidades
export interface ObjetoLiberacion {
  id?: number;
  codigo: string;
  nombre: string;
  moneda: string;
  sociedad?: string;
  tipoCotizacion: string;
  excluirAprobadoresPrevios: boolean;
  uuid?: number;
}

export interface AprobadorPaso {
  id?: number;
  idUsuario: number;
  nombreUsuario?: string; // Para mostrar en la interfaz
  uuid?: number;
}

export interface PasoLiberacion {
  id?: number;
  numeroPaso: number;
  aprobadores: AprobadorPaso[];
  uuid?: number;
  expanded?: boolean;
}

export interface ReglaLiberacion {
  id?: number;
  operador: OperadorRegla;
  montoMin?: number;
  montoMax?: number;
  prioridad: number;
  activa: boolean;
  pasos: PasoLiberacion[];
  objeto?: ObjetoLiberacion;
  uuid?: number;
  expanded?: boolean;
}

export interface ObjetoLiberacionForm extends ObjetoLiberacion {
  reglas: ReglaLiberacion[];
  expanded?: boolean;
}

// Interfaces para formularios y UI
export interface UsuarioOption {
  id: number;
  nombre: string;
  username: string;
  email?: string;
}

export interface MonedaOption {
  codigo: string;
  nombre: string;
}

export interface SociedadOption {
  codigo: string;
  nombre: string;
}

// Interfaces para validación
export interface ValidationErrors {
  [key: string]: boolean;
}

// Interface para respuestas de API
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// Tipos de cotización disponibles
export const TIPOS_COTIZACION = [
  { value: 'V', label: 'Venta' },
  { value: 'C', label: 'Compra' },
  { value: 'P', label: 'Promedio' }
];

// Operadores de regla con etiquetas
export const OPERADORES_REGLA = [
  { value: OperadorRegla.MAYOR_QUE, label: 'Mayor que' },
  { value: OperadorRegla.MENOR_QUE, label: 'Menor que' },
  { value: OperadorRegla.MAYOR, label: 'Mayor' },
  { value: OperadorRegla.MENOR_IGUAL, label: 'Menor igual' },
  { value: OperadorRegla.ENTRE, label: 'Entre' },
  { value: OperadorRegla.IGUAL, label: 'Igual' },
  { value: OperadorRegla.DIFERENTE, label: 'Diferente' }
];

// Monedas por defecto
export const MONEDAS_DEFAULT: MonedaOption[] = [
  { codigo: 'PEN', nombre: 'Soles Peruanos' },
  { codigo: 'USD', nombre: 'Dólares Americanos' },
  { codigo: 'EUR', nombre: 'Euros' }
];
