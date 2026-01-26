export interface ContabilizacionAntGastosResponseModel{
anticipos:ContabilizarAntgastosRESTModel[];
clase_doc:any[];
bloq_pago:any[];
cme:any[];
via_pago:any[];
}
export interface ContabilizacionAntGastoModel{
  anticipos:ContabilizarAntgastosModel[];
  clase_doc:any[];
  bloq_pago:any[];
  cme:any[];
  via_pago:any[];
}


export interface ContabilizarAntgastosModel {
  sociedad: string;
  descripcion?: string; // Descripción de la sociedad
  beneficiario: string;
  nombre: string;
  id: number;
  fecha_solicitud: string;
  fecha_aprobacion: string;
  tipo: string;
  referencia: string;
  motivo: string;
  moneda: string;
  importe: number;
  area: string;
  autorizacion: Autorizacion;
  anticipo: Anticipo;
  open: boolean;
  tipo_anticipo:String;
  solicitante: String;
}

export interface ContabilizarAntgastosRESTModel {
  sociedad: string;
  descripcion?: string; // Descripción de la sociedad
  beneficiario: string;
  nombre: string;
  id: number;
  fecha_solicitud: Date;
  fecha_aprobacion: Date;
  tipo: string;
  referencia: string;
  motivo: string;
  moneda: string;
  importe: number;
  area: string;
  autorizacion: Autorizacion;
  anticipo: Anticipo;
  tipo_anticipo:String;
  solicitante: String;
}

export interface Autorizacion {
  autorizado: boolean;
  nro_doc: null | string;
}

export interface Anticipo {
  autorizado: boolean;
  nro_doc: null | string;
}
