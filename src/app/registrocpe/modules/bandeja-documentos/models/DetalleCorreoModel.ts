import {
  ResponseModel
} from "@root/shared/ResponseModel";


export interface CorreoBandejaModel{
  id: number
  asunto: string
  envia: string
  estadoValidacion: string
  fecha: string
  hora: string
  archivos: number
  emailconfig: string
  code: string
  fechadata: string
}

export interface DetalleCorreoModel {
  ruc: string
  estadoComprobante: string
  razonSocial: string
  comprobante: string
  archivos: Archivo[]
  asunto:string;
  envia:string;
  hora:string;
  fecha:string;
  estado:number
  respuestaSunat:any;
  observacion:string
  correo: Correo


}
export interface Correo {
  asunto: string
  copia: string[]
  cuerpo: string
  fechaEnvio: string
  para: string[]
  estado: string
}

export interface Archivo {
  nombre: string
  etiqueta: string
  id: number
  idEmail: number
  peso:number
}
export interface RespuestaSunat{

  estadoCp: number
  estadoRuc: string
  condDomiRuc: string
  observaciones: string[]

}
