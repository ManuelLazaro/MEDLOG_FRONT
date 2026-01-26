export interface DetalleContabilizacionModel {
  contabilizar: boolean
  header_rendicion: HeaderRendicion
  cabeceras_documentos: CabecerasDocumento[]
  detalles_documentos: DetallesDocumento[]
  reembolsos:any[]
  devoluciones :DevolucionModel[]

  data_urls: DataUrl[]
}
export interface DevolucionModel{
  blart: string
  headertxt: string
  itemtxt: string
  zuonr: string
  ercode: string
  currency: string
  amntdoccur: string
  glaccount: string
  fechacontabilizacion:string;
  fechadocumento:string;
  url:string;
  id_devolucion:string;
}


export interface HeaderRendicion {
  ercodigo: string
  partner: string
  nrosol: string
  sociedad: string
  anio: string
  moneda: string
}

export interface CabecerasDocumento {
  ruc_proveedor: string
  tipo_documento: string
  serie_numero: string
  electronico: string
  nombre_proveedor: string
  sociedad: string
  clase_documento: string
  fecha_documento: string
  fecha_contabilizacion: string
  fecha_conversion: string
  texto_cabecera: string
  texto_posicion: string
  numero_asignacion: string
  tipo_retencion: string
  codigo_retencion: string
  moneda: string
  importe_documento: string
  importe_impuesto: string
  indicador_iva: string
  condiciones_pago: string
  bloqueo_pago: string
  fecha_base: string
  via_pago: string
  id: number
  validacion_sunat?: string // Added optional SUNAT validation field
}

export interface DetallesDocumento {
  ruc_proveedor: string
  tipo_documento: string
  serie_numero: string
  clave_contabilizacion: string
  cuenta_contable: string
  numero_orden: string
  centro_costo: string
  elemento_pep: string
  indicador_iva: string
  importe_moneda_doc: string
  importe_base: string
  no_gravada:string;
  indicador_iva_no_gravada:string;
}

export interface DataUrl {
  ruc_proveedor: string
  tipo_documento: string
  serie_numero: string
  titulo: string
  url: string
}