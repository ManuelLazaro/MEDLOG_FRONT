export interface ReporteContaFacturasModel{
  comprobante: string
  currency: string
  docReference: string
  emisionDate: string
  id: number
  igv: number
  amount: number
  amountWthIgv: number
  ruc: string
  codComprobante: string
  idEmail: number
  razonSocial: string
  indicadorIva: string
  tipoDocumento: string
  abbreviation: string
  tipoXml: string
  contabilizado: boolean
  open : boolean
  tempdata:any;
  indiret:string
  descret:string
  escenario:string;
  rechazada:boolean;
  manual:string;

  ///extras fb60
  ceco:string;
  pep:string;
  orden:string;
  cuentaMayor:string;


}
export interface ReporteContaFacturasUnaceModel{
  comprobante: string
  currency: string
  docReference: string
  emisionDate: string
  id: number
  igv: number
  amount: number
  amountWthIgv: number
  ruc: string
  codComprobante: string
  idEmail: number
  razonSocial: string
  abbreviation: string
  tipoXml: string
  escenario: string
  contabilizado: boolean
  rechazada:boolean;
  open : boolean
  tempdata:any;
  oc:string;
}
export interface ReporteServiciosPublicosModel{
  nombre: string
  asunto: string
  recibo: string
  prefijo: string
  ordenCompra: string
  hes: string
  contabilizado: boolean
  rechazada:boolean;
  open : boolean
  tempdata:any;
  idEmail: number
}
export interface ReporteSolAnticipoModel{
  id: number
  sociedad: string
  codigo: string
  motivo: string
  moneda: string
  monto: number
  imputacion: string
  estado: string
  username: string
  contabilizado: boolean
  open : boolean
  tempdata:any;
  rechazada:boolean;
}
export interface ReporteLiquidacionesModel{
  id: number
  codigo_acreedor: string
  destino: string
  estado: string
  create_at: string
  fecha_fin: string
  fecha_inicio: string
  imputacion: string
  moneda: string
  monto: number
  motivo: string
  numero_solicitud: string
  pais: string
  sociedad: string
  id_solicitante: number
  id_objeto: number
  ebelnr: any
  fecha_contabilizacion: any
  gjahr: any
  usuario_contabilizador: any
  valor_imputacion: string
  concepto: string
  username:string;
  codigo_entrega:string;
  contabilizado: boolean
  open : boolean
  tempdata:any;
  rechazada:boolean;

}
