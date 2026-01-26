import { Injectable } from '@angular/core';
import {
  Config
} from "@root/config";
import {
  HttpClient
} from "@angular/common/http";
import {
  Observable
} from "rxjs";
import {
  ResponseModel
} from "@root/shared/ResponseModel";

@Injectable({
  providedIn: 'root'
})
export class ProcesoAdopcionService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }


  cargarMensajes():Observable<ResponseModel<any>>{
    const url = `${this.apiUrl}/adopcion/mensajes`;
    return this.httpClient.get<ResponseModel<any>>(url);
  }

  cargarRucs():Observable<ResponseModel<any>>{
    const url = `${this.apiUrl}/adopcion/rucs`;
    return this.httpClient.get<ResponseModel<any>>(url);
  }
  generarCorreo(payload:any){
    const url = `${this.apiUrl}/adopcion/generar-correo`;
    return this.httpClient.post(url,payload);
  }
  cargarEmpresas():Observable<ResponseModel<any[]>>{
    const url = `${this.apiUrl}/adopcion/empresas`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }
  reprocesarRuc(ruc:string):Observable<ResponseModel<any>>{
    return this.httpClient.get<ResponseModel<any>>(`${this.apiUrl}/adopcion/generar-xml/${ruc}`);
  }

}
