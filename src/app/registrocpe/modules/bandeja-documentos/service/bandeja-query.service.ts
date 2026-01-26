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
import {
  CorreoBandejaModel,
  DetalleCorreoModel
} from "@root/registrocpe/modules/bandeja-documentos/models/DetalleCorreoModel";

@Injectable({
  providedIn: 'root'
})
export class BandejaQueryService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  obtenerCorreos(): Observable<ResponseModel<CorreoBandejaModel[]>> {
    const url = `${this.apiUrl}/bandeja`;
    return this.httpClient.get<ResponseModel<CorreoBandejaModel[]>>(url)
  }
  obtenerCorreosExteriores(): Observable<ResponseModel<CorreoBandejaModel[]>> {
    const url = `${this.apiUrl}/bandeja/exteriores`;
    return this.httpClient.get<ResponseModel<CorreoBandejaModel[]>>(url)
  }

  detalleCorreo(id: number): Observable<ResponseModel<DetalleCorreoModel>> {
    const url = `${this.apiUrl}/bandeja/${id}`;
    return this.httpClient.get<ResponseModel<DetalleCorreoModel>>(url);
  }

  cargarMaxima(lastTime: any,id:any) {
    const url = `${this.apiUrl}/bandeja`;
    return this.httpClient.post<ResponseModel<CorreoBandejaModel[]>>(url,{
      fecha:lastTime,
      idemail:id
    })
  }
}
