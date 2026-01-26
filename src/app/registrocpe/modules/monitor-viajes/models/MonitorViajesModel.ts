import { EncabezadoLiquidacion } from './CajaChicaModel';

export interface MonitorViajesModel {
  sociedad: string;
  solicitante: string;
  id: string;
  fecha_solicitud: string;
  motivo: string;
  moneda: string;
  importe: number;
  solicitante_id: string;
  area: string;
  autorizacion: Autorizacion;
  anticipo: Anticipo;
  nro_doc_anticipo: null | string;
  rendicion: boolean;
  aprobacion_gastos: AprobacionGastos;
  liquidacion: boolean;
  open: boolean;
  id_archivo: string;
  contabilizado: boolean;
  tipo: string;
  cajaChicaEncabezado?: EncabezadoLiquidacion;
}

export interface MonitorViajesRESTModel {
  sociedad: string;
  solicitante: string;
  solicitante_id: string;
  id: string;
  fecha_solicitud: Date;
  motivo: string;
  moneda: string;
  importe: number;
  area: string;
  autorizacion: Autorizacion;
  anticipo: Anticipo;
  nro_doc_anticipo: null | string;
  rendicion: boolean;
  aprobacion_gastos: AprobacionGastos;
  liquidacion: boolean;
  id_archivo: string;
  contabilizado: boolean;
  tipo: string;
}

export interface AprobacionGastos {
  aprobado: boolean;
  nro_doc: null | string;
}

export interface Autorizacion {
  autorizado: boolean;
  nro_doc: null | string;
}

export interface Anticipo {
  autorizado: boolean;
  nro_doc: null | string;
}