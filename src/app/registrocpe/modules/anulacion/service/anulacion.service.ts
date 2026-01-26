import { Injectable } from '@angular/core';
import {
  Config
} from "@root/config";
import {
  HttpClient
} from "@angular/common/http";
import {
  map,
  Observable
} from "rxjs";
import {
  ResponseModel
} from "@root/shared/ResponseModel";
import {
  AnulacionModel,
  DetalleComprobanteAnulacion,
  RespuestaAnulacion
} from "@root/registrocpe/modules/anulacion/models/AnulacionModel";
import {
  DetalleComprobanteContaModel
} from "@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel";

@Injectable({
  providedIn: 'root'
})
export class AnulacionService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  cargarContabilizados():Observable<ResponseModel<AnulacionModel[]>>{
    const url = `${this.apiUrl}/anulacion/contabilizados`;
    return this.httpClient.get<ResponseModel<AnulacionModel[]>>(url).pipe(map(value => {
      value.data.forEach(value1 => {
        value1.anulado=false;
      })

        return value;
    }))
  }
  motivosAnulacion(){
    const url = `${this.apiUrl}/motivos/anulacion`;
    return this.httpClient.get(url);
  }
  anularComprobante(data:any):Observable<ResponseModel<RespuestaAnulacion[]>>{
    const url = `${this.apiUrl}/anulacion`;
    return this.httpClient.post<ResponseModel<RespuestaAnulacion[]>>(url,data);
  }

  getDetalleComprobante(comprobante: string, idEmail: number, ruc: string, codcomprobante: string):Observable<ResponseModel<DetalleComprobanteAnulacion>> {
    const url = `${this.apiUrl}/anulacion/${idEmail}?comprobante=${comprobante}&ruc=${ruc}&codcomprobante=${codcomprobante}`;
    return this.httpClient.get<ResponseModel<DetalleComprobanteAnulacion>>(url).pipe(map(value => {
      value.data.detalleComprobante=value.data.detalleComprobante.map(value1 => {
        value1.quotas=JSON.parse(value1.quotas);
        value1.retencion=JSON.parse(value1.retencion);
        return value1;
      })
      value.data.detalleSap=value.data.detalleSap.map(value1 => {
        value1.open=false;
        return value1;

      })
      return value;
    }))
  }
  validarSap(idEmail:number):Observable<any>{

    return this.httpClient.post<ResponseModel<boolean>>(`${this.apiUrl}/analista/validarSap/${idEmail}`,null);
  }
}
