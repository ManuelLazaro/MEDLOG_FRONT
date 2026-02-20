export interface EmpresasAnalistaModel {
    ruc: string
    name: string

}

export interface MensajeAnalistaModel {
    codigo: string
    mensaje: string
}

export interface AnalistaModel {
    id: number
    codComprobante: any
    abbreviation: string
    razonSocial: string
    comprobante: string
    fechaEmision: string
    prefix: string
    statusRecepcion: string
    statusSunat: string
    statusSap: string
    statusFinal: string
    mensaje: string
    idEmail: number
    enviado: string
    quotas: Array<{
        nombrecuota: string
        monto: number
        fecha: string
    }>
    referencia: string
    ruc: string
    metodoPago: string;
    rsocial: string;
    codigoNota: string;
    descripcionNota: string;
    tipoNota: string;
    tiponuevo?: string;
    umbral?: string;
    importeSinIgv: string;
    parestado?: string
    detalles?: DetalleAnalistaModel[]
}
export interface AnalistaNCNDModel {
    id: number
    codComprobante: any
    abbreviation: string
    razonSocial: string
    comprobante: string
    fechaEmision: string
    prefix: string
    statusRecepcion: string
    statusSunat: string
    statusSap: string
    statusFinal: string
    mensaje: string
    idEmail: number
    enviado: string
    quotas: Array<{
        nombrecuota: string
        monto: number
        fecha: string
    }>
    referencia: string
    ruc: string
    metodoPago: string;
    rsocial: string;
    codigoNota: string;
    descripcionNota: string;
    tipoNota: string;
    tiponuevo?: string;
    umbral?: string;
    importeSinIgv: string;
    par?: boolean
    parestado?: string
    detalles?: DetalleAnalistaModel[]
    moneda: string
    sunat: string
}


export interface DetalleAnalistaModel {
    valdoc: Valdoc
    valsun: Valsun
    valsap: ValSap[]
    valsapcom: Valsapcom[]
    valmensajes: Valmensaje[]
    idEmail: number
    correo: string
    fechaEnvio: string
    datosXml: DatosXml
    active: boolean
}

export interface ValSap {
    idEmail: string;
    remplazado: string;
    etiqueta: string;
    tipoDocumento: string;
    numeroDocumento: string;
    neto: number;
    rucIdentificacionFiscal: string;
    sociedad: string;
    numeroMensaje: string;
    textoMensaje: string;
    guianro: string;
    idFile: number;
    dias: number;
    condicionp: string;
    fechabase: string;
    mensaje_sap: string;
}


export interface Valdoc {
    ruc: string
    comprobante: string
    archivos: Archivo[]
    validaciones: Validacione[]
}

export interface Archivo {
    nombre: string
    etiqueta: string
    id: number
    idEmail: number
    datos: string
}

export interface Validacione {
    name: string
    color: string
    mensaje: string;
}

export interface Valsun {
    estadosCpe: EstadosCpe[]
    agenteRetencion: AgenteRetencion[]
}

export interface Valmensaje {
    name: string
    message: string
    status: string
}

export interface EstadosCpe {
    tipo: string
    descripcion: string
    color: string
}

export interface AgenteRetencion {
    tipo: string
    descripcion: string
    color: any
}

export interface Valsapcom {
    mensaje: string
    contabilizadoSap: number
    moneda: string
    monto: number
    comprobante: string
    id: number
    name: string
    igv: number
    mensajeSap: string
}

export interface DatosXml {
    id: number
    comprobante: string
    ruc: string
    companyName: string
    currency: string
    xmlCode: string
    purcharseCode: string
    emisionDate: string
    rucReceiver: string
    creationDate: string
    amount: number
    igv: number
    ammountWithoutIgv: number
    description: string
    docReference: string
    noteCode: string
    noteDesc: string
    paymentMethod: string
    paymentMethodAmount: number
    quotas: Quota[]
    retention: any[]
    detraction: any[]
    observaciones: any
    guia: string
    numeroLiquidacionPorte: string
    ordenPorte: string;
    abierto: number
    prefijo: string;
}

export interface Quota {
    nombrecuota: string
    monto: number
    fecha: string
}
