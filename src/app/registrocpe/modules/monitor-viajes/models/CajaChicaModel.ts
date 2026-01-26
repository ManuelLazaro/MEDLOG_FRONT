// ============================================
// MODELO PARA EL ENCABEZADO DE CAJA CHICA
// ============================================
export interface EncabezadoLiquidacion {
    sociedad: string;
    codigo_acreedor: string;
    nombre: string;
    numero_liquidacion: string;
    caja_chica: string;
    nombre_caja: string;
    moneda: string;
    fondo: number;
    gastos: number;
    rendicion: string;
    liquidacion: string;
}

// ============================================
// MODELOS PARA LA TABLA DE DETALLE DE CAJA CHICA
// ============================================
export interface CabeceraCajaChica {
    nro_liq: string;
    cajo_number: string;
    comp_code: string;
    currency: string;
    period: string;
    responsable: string;
}

export interface DetalleItem {
    pos_liq: string;
    stcd1: string;
    raz_social: string;
    bp_name: string;
    document_date: string;
    posting_date: string;
    tip_comp: string;
    nro_comp: string;
    tax_code: string;
    h_payments: string;
    transact_number: string;
    gl_account: string;
    kostl: string;
    aufnr: string;
    ps_psp_pnr: string;
}

export interface DocumentoURL {
    ruc_prov: string;
    doc_type: string;
    doc_sernum: string;
    titulo: string;
    url: string;
}

export interface TablaDetalle {
    i_gastos: string;
    i_ingresos: string;
    i_cab_cch: CabeceraCajaChica;
    it_det_cch: DetalleItem[];
    it_data_url: DocumentoURL[];
}

// detalle de caja chica contabilizacion

export interface DetalleCajaChica {
  cabecera: Cabecera
  detalle_posicion: DetallePosicion[]
  fondo_fijo: FondoFijo[]
  data_url: DataUrlCajaChica[]
}

export interface Cabecera {
  id: number
  nro_liq: string
  cajo_number: string
  comp_code: string
  currency: string
  period: string
  i_gastos: string
  i_ingresos: string
  estado: string
  monto_entregado: number
  monto_gastado: any
  monto_rendido: number
  monto_devolucion: number
  centro_costo: any
  id_solicitante: number
  fecha_inicio: string
  fecha_fin: string
  fecha_aprobacion: any
  fecha_contabilizacion: any
  doc_sap: any
  estado_sap: string
}

export interface DetallePosicion {
  id: number
  id_liquidacion_caja_chica: number
  nro_liq: string
  pos_liq: number
  stcd1: string
  raz_social: string
  bp_name: string
  document_date: string
  posting_date: string
  tip_comp: string
  nro_comp: string
  tax_code: string
  h_payments: string
  transact_number: string
  gl_account: string
  kostl: string
  aufnr: string
  ps_psp_pnr: string
  estado: string
  moneda: string
  no_gravada: number
  igv: number
  descripcion: string
  validacion_sunat: any
  doc_sap: any
  estado_sap: string
  sociedad: string
  no_libro: string
}

export interface FondoFijo {
  id: number
  sociedad: string
  no_libro: string
  nombre: string
  fondo: number
  moneda: string
  fecha: string
  doc_financiero: string
  ejercicio: string
  usuario: string
  id_libro_caja: number
  nro_liq: string
}

export interface DataUrlCajaChica {
  id: number
  id_liquidacion_caja_chica: number
  nro_liq: string
  ruc_prov: string
  doc_type: string
  doc_sernum: string
  titulo: string
  url: string
}
