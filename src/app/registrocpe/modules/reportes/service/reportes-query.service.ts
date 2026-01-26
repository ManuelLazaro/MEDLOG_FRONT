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
  DetalleComprobanteAnulacion
} from "@root/registrocpe/modules/anulacion/models/AnulacionModel";
import {
  DetalleComprobanteContabilizado
} from "@root/registrocpe/modules/reportes/models/ReportesContabilizadoModel";
import {
  ReporteGeneralModel
} from "@root/registrocpe/modules/reportes/models/ReporteGeneralModel";

@Injectable({
  providedIn: 'root'
})
export class ReportesQueryService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  cargarContabilizados():Observable<ResponseModel<any[]>>{
    const url = `${this.apiUrl}/reportes/contabilizados`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }
  cargarTipoCambio(mes:string,anio:string,moneda:string):Observable<any>{

    const url=`${this.apiUrl}/reporting/tipocambionocontable/${mes}/${anio}/${moneda}`;
    return this.httpClient.get<any>(url);

  }

  getDetalleComprobante(comprobante: string, idEmail: number, ruc: string, codcomprobante: string):Observable<ResponseModel<DetalleComprobanteContabilizado>> {
    const url = `${this.apiUrl}/reportes/${idEmail}?comprobante=${comprobante}&ruc=${ruc}&codcomprobante=${codcomprobante}`;
    return this.httpClient.get<ResponseModel<DetalleComprobanteContabilizado>>(url).pipe(map(value => {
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
  cargarReporteGeneral():Observable<ResponseModel<ReporteGeneralModel[]>>{
    const url=`${this.apiUrl}/reporting/general`
    return this.httpClient.get<ResponseModel<ReporteGeneralModel[]>>(url);
  }
}
