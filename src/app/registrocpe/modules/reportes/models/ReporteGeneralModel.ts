export interface ReporteGeneralModel{
    sociedad: string
    fecha: string
    ruc: string
    razon_social: string
    cod_comprobante: string
    comprobante: string
    moneda: string
    monto: number
    factura_ffi: string
    fecha_contabilizacion_ffi?: string
    status_final: string
    observacion?: string
    pedido?: string
    guia: string
    asunto: string
    rsocial:string
}