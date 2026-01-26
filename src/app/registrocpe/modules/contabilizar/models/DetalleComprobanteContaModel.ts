export interface DetalleComprobanteContaModel {
    detalleComprobante: DetalleComprobante[]
    detalleArchivos: DetalleArchivo[]
    detalleSap: DetalleSap[]
    padrones: Padrone[]
    retenciones: any[]
    claseDocumentos: ClaseDocumento[]
    indicadores: Indicadore[]
    email:string;
    asunto:string;
    contabilizado:boolean;
    mensaje:string;
}


export interface DetalleComprobanteFB60ContaModel {
  detalleComprobante: DetalleComprobante[]
  detalleArchivos: DetalleArchivo[]
  detalleSap: DetalleSap[]
  padrones: Padrone[]
  retenciones: any[]
  claseDocumentos: ClaseDocumento[]
  indicadores: Indicadore[]
  email:string;
  asunto:string;
  contabilizado:boolean;
  mensaje:string;
  listaDatos: ListaDato[]
}


export interface DetalleServicioPublicoContaModel {
    detalleComprobante: any[]
    detalleArchivos: DetalleArchivo[]
    detalleSap: DetalleSap[]
    retenciones: any[]
    claseDocumentos: ClaseDocumento[]
    indicadores: Indicadore[]
    email:string;
    asunto:string;
    dataocruc: Dataocruc
}
export interface Dataocruc {
    ordenCompra: string
    sociedad: string
    moneda: string
    codproveedor: string
    ruc: string
    nombreProveedor: string
}

export interface DetalleComprobante {
    igv: any;
    ruc: string
    comprobante: string
    company_name: string
    payment_method: string
    payment_method_amount: string
    currency: string
    quotas: any
    retencion: any
    id_file: number
    id_pdf: number
    indicador_retencion:string;
    indicador_tipo_retencion:string;
    escenario:string;
    liq_porte:string;
    monto_sin_igv:number;
    monto:number;
    cabecera:string;
}

export interface DetalleArchivo {
    id: number
    nombre: string
    etiqueta: string
    id_email: number
    peso: number
    ruta: string
    extension: string
}

export interface DetalleSap {
    id_email: number
    fecha_doc: string
    company_name: string
    description: string
    guia_nro: string
    cantidad: number
    valor_neto: number
    sociedad: string
    n_material: string
    t_breve_material: string
    n_cuenta_mayor: string
    t_n_cuenta_mayor: string
    indicador_retencion: string
    porcentaje_retencion: string
    descripcion_retencion: string
    liquidacion_transportista: string
    liquidacion_contratista: string
    posiciones: Posicione[]
    budat: string
    bukrs: string
    belnr: string
    gjahr: string
    tipdo: string
    waers: string
    blart: string
    buzei: string
    xblnr: string
    bldat: string
    stcd1: string
    rmwwr: number
    witht: any
    zterm: string
    mwskz: string
    zfbdt: any
    ebeln: string
    lifnr: string
    tor_ID: string
    tor_ITEM: string
    wt_WITHCD: string
    nro_DOCEM: string
    eje_DOCEM: string
    pos_DOCEM: string
    nro_DOCHES: string
    pos_DOCHES: string
    xblnr_ORIG: string
    werks: string
    fiseimporte:string;
    open: boolean
    centro_coste:string

}


export interface Padrone {
    texto: string
    ruc: string
    apartir_del: string
}
export interface ClaseDocumento {
    defecto: string
    blart: string
    ltext: string
}
export interface Indicadore {
    indicadorIva: string
    denominacion: string
}


export interface Posicione {
    id_email: number
    fecha_doc: string
    company_name: string
    description: string
    guia_nro: string
    cantidad: number
    valor_neto: number
    sociedad: string
    n_material: string
    t_breve_material: string
    n_cuenta_mayor: string
    t_n_cuenta_mayor: string
    indicador_retencion: string
    porcentaje_retencion: string
    descripcion_retencion: string
    liquidacion_transportista: string
    liquidacion_contratista: string
    budat: string
    bukrs: string
    belnr: string
    gjahr: string
    tipdo: string
    waers: string
    blart: string
    buzei: string
    xblnr: string
    bldat: string
    stcd1: string
    rmwwr: number
    witht: any
    zterm: string
    mwskz: string
    zfbdt: any
    ebeln: string
    lifnr: string
    tor_ID: string
    tor_ITEM: string
    wt_WITHCD: string
    nro_DOCEM: string
    eje_DOCEM: string
    pos_DOCEM: string
    nro_DOCHES: string
    pos_DOCHES: string
    xblnr_ORIG: string
    werks: string
}

export interface ListaDato {
  datos?: Dato[]
  tabla?: string
}

export interface Dato {
  label: string
  value: string
}

export interface  DetalleSolAnticipoModel{
  rfcParameters: any
  cabecera: CabeceraSolAnticipoModel
  posiciones: PosicionSolAnticipoModel[]
}
export  interface CabeceraSolAnticipoModel{
  fecha_documento: any
  clase_documento: any
  sociedad: string
  fecha_contabilizacion: any
  mes: any
  moneda: string
  tipo_cambio: any
  texto_cabecera: any
  nro_documento: string
  indicador: any
  numero_documento_ref:any
}
export interface PosicionSolAnticipoModel{
  importe: number
  fecha_base: any
  clave_bloqueo_pago: any
  via_pago: any
  numero_asignacion: any
  texto_posicion: any
}
export interface ComprobanteEntregasModel{

  comprobantes: ComprobanteSolAnticipo[]
  indicadores_iva: Indicadore[]
  clase_doc: ClaseDocumento[]
  listaDatos:any[]


}
export interface ComprobanteSolAnticipo {
  id: number
  comprobante: string
  create_at: string
  doc_sap: any
  estado_sap: string
  fecha_contabilizacion: any
  fecha_emision: string
  igv: number
  importe_total: number
  moneda: string
  razon_social: string
  ruc: string
  ruta_archivo: string
  tipo: string
  usuario_sap: any
  validacion_sunat: string
  id_entrega_rendir: number
  imagen: any
  ceco: string
  pep: string
  orden: string
  cuenta_mayor: string

//campos extras
  retenciones: any[]
  retencionList:any[];

  posiciones:any[];

  //campos llenar

  clase_doc:string;
  texto_cabecera:string;
  condicion_pago:string;

  tiporet:any;
  indiret:any;
  iva:any;
  fecha_base:any;


  open:boolean;
  status: boolean;
  contabilizado:boolean;

}
