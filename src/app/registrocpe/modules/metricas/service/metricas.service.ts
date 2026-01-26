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
  MetricaUsuarioContabilizacionesModel
} from "@root/registrocpe/modules/metricas/models/metricasModel";

@Injectable({
  providedIn: 'root'
})
export class MetricasService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  cargarMetricasContabilizaciones(rango:any):Observable<ResponseModel<any[]>>{

    const url=`${this.apiUrl}/reporting/${rango}`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  cargarMetricasUsuarioContabilizaciones(rango:any):Observable<ResponseModel<MetricaUsuarioContabilizacionesModel[]>>{

    const url=`${this.apiUrl}/reporting/usuario/${rango}`;
    return this.httpClient.get<ResponseModel<MetricaUsuarioContabilizacionesModel[]>>(url);

  }
  cargarMetricasTiemposContabilizacion(rango:any):Observable<ResponseModel<any>>{

    const url=`${this.apiUrl}/reporting/promedios/${rango}`;
    return this.httpClient.get<ResponseModel<any>>(url);

  }
}
