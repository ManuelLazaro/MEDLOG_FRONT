export interface ReportesContabilizadosModel {
    id: number
    currency: string
    abbreviation: string
    comprobante: string
    tipo_documento: string
    cod_comprobante: string
    id_email: number
    razon_social: string
    amount_wth_igv: number
    doc_reference: string
    emision_date: string
    indicador_iva: any
    tipo_xml: string
    ruc: string
    amount: number
    igv: number
    anulado:boolean
    open : boolean
    tempdata:any;
    fecha_contabilizacion:string
}

export interface DetalleComprobanteContabilizado {
    detalleComprobante: DetalleComprobante[]
    detalleArchivos: DetalleArchivo[]
    detalleSap: DetalleSap[]
    padrones: Padrone[]
    motivosAnulacion: MotivosAnulacion[]
    indicador:string;
    tipoIndicador:string;
}
export interface MotivosAnulacion {
    stgrd: string
    txt40: string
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
    fecha_contabilizacion: string
    ejercicio: string
    documentofi: string
    sociedad: string
    fecha_base: string
    texto_cabecera:string
}

export interface DetalleArchivo {
    id: number
    nombre: string
    etiqueta: string
    id_email: number
    peso: number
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
    ebeln: string
    lifnr: string
    witht: string
    waers: string
    gjahr: string
    belnr: string
    bukrs: string
    budat: string
    blart: string
    zterm: string
    mwskz: string
    zfbdt: any
    rmwwr: number
    bldat: string
    xblnr: string
    buzei: string
    tipdo: string
    stcd1: string
    wt_WITHCD: string
    xblnr_ORIG: string
    posiciones: PosicioneAnul[]
    open: boolean
}

export interface Padrone {
    texto: string
    ruc: string
    apartir_del: string
}

export interface PosicioneAnul {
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
    wt_WITHCD: string
    xblnr_ORIG: string
    xblnr: string
    witht: string
    bldat: string
    buzei: string
    zfbdt: any
    budat: string
    zterm: string
    rmwwr: number
    blart: string
    gjahr: string
    tipdo: string
    waers: string
    bukrs: string
    ebeln: string
    lifnr: string
    mwskz: string
    stcd1: string
    belnr: string
    pos_DOCHES: string
    nro_DOCHES: string
    nro_DOCEM: string
    pos_DOCEM: string
    eje_DOCEM: string
}


export interface  RespuestaAnulacion{
    id: string
    message: string
    number: string
    type: string
    bukrs: string
    gjahr: string
    belnr: string
    belnr_FA: string
    gjahr_FA: string
    belnr_FA_MM: string
    gjahr_FA_MM: string
}
