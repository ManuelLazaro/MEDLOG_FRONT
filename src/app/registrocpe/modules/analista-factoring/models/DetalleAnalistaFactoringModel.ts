export interface DetalleAnalistaFactoringModel{
    id: number
    cod_cpe: string
    codigo_moneda: string
    comprobante: string
    cuotas: string
    disconformidad: string
    estado_comprobante: string
    fecha_emision: string
    fecha_plazo_pago: string
    fecha_puesta_disposicion: string
    id_empresa: number
    inconsistencias: string
    monto_importe_total_factura: number
    monto_retencion_rhe: number
    monto_total_neto_recibido_rhe: number
    monto_total_rhe: number
    monto_pago_pendiente: number
    num_cpe: string
    ruc: string
    serie: string
    subsanacion: string
    validacion_oc: string
    validacion_proveedor: string
    importe_factura?: number
    importe_orden: any
    importe_orden_facturado: any
    importe_orden_pendiente: any
    tipo_estado: string
    tipo_validacion: string
    moneda: any
    pedido: any
    sociedad: any
    code_message:string;
    message:string;
}