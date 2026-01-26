import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { delay, map, Observable } from 'rxjs';
import { ResponseModel } from '@root/shared/ResponseModel';
import { MonitorViajesModel, MonitorViajesRESTModel } from '../models/MonitorViajesModel';
import { MonitorViajeDetalleModel } from '../models/monitor-viajes-detalle.model';
import { Config } from '@root/config';
import { MonitorViajesMapper } from '../mapper/monitor-viajes-mapper';
import {
  ConsultaConfiguracion
} from "@root/registrocpe/modules/monitor-viajes/components/detalle-monitor-contabilizacion/detalle-monitor-contabilizacion.component";
import {DetalleCajaChica, EncabezadoLiquidacion, TablaDetalle} from '../models/CajaChicaModel';

@Injectable({
  providedIn: 'root'
})
export class MonitorViajesService {

  private readonly apiUrl: string = Config.API_URL + "/api/rg";
  //private readonly apiURL:string = "http://localhost:8080/api"

  constructor(private HttpClient: HttpClient) { }

  getOpcionesFiltros(): Observable<any> {
    const url = `${this.apiUrl}/monitor-viajes/filtros`;
    return this.HttpClient.get<any>(url);
  }

  getMonitorViajes(filtros?: {
    sociedad?: string | null,
    tipo?: string | null,
    id?: string | null,
    fechaDesde?: string | null,
    fechaHasta?: string | null,
    solicitante?: string | null,
    estado?: string | null
  }): Observable<ResponseModel<MonitorViajesModel[]>> {
    const url = `${this.apiUrl}/monitor-viajes`;

    // Construir parámetros de consulta
    let params: any = {};
    if (filtros) {
      if (filtros.sociedad) params.sociedad = filtros.sociedad;
      if (filtros.tipo) params.tipo = filtros.tipo;
      if (filtros.id) params.id = filtros.id;
      if (filtros.fechaDesde) params.fechaDesde = filtros.fechaDesde;
      if (filtros.fechaHasta) params.fechaHasta = filtros.fechaHasta;
      if (filtros.solicitante) params.solicitante = filtros.solicitante;
      if (filtros.estado) params.estado = filtros.estado;
    }

    return this.HttpClient.get<ResponseModel<MonitorViajesRESTModel[]>>(url, { params }).pipe(
      map(response => ({
        ...response,
        data: MonitorViajesMapper.toArrayMonitorViajesModel(response.data)
      }))
    )
  }

  getMonitorViajeDetalle(id: string): Observable<ResponseModel<MonitorViajeDetalleModel[]>> {
    const url = `${this.apiUrl}/monitor-viajes/${id}`;
    return this.HttpClient.get<ResponseModel<MonitorViajeDetalleModel[]>>(url).pipe(
      delay(1000)
    );
  }

  cargarDetalleContabilizacion(id: any): Observable<ResponseModel<any>> {
    const url = `${this.apiUrl}/contabilizar/gastos/detalle/${id}`;
    return this.HttpClient.get<ResponseModel<any>>(url);
  }

  cargarConfiguracion(): Observable<ResponseModel<ConsultaConfiguracion>> {
    const url = `${this.apiUrl}/contabilizar/gastos/detalle/consulta`;
    return this.HttpClient.get<ResponseModel<ConsultaConfiguracion>>(url);
  }

  contabilizarGastos(payload: any): Observable<ResponseModel<any>> {
    const url = `${this.apiUrl}/contabilizar/gastos`;
    return this.HttpClient.post<ResponseModel<any>>(url, payload);
  }

  rechazarComprobante(payload: any): Observable<ResponseModel<any>> {
    const url = `${this.apiUrl}/rechazar/gasto`;
    return this.HttpClient.post<ResponseModel<any>>(url, payload);
  }


  /**
   * Obtiene el listado de cajas chicas (encabezados)
   */
  getCajasChicas(filtros?: {
    sociedad?: string | null,
    fechaDesde?: string | null,
    fechaHasta?: string | null,
    estado?: string | null,
    nroLiq?: string | null
  }): Observable<ResponseModel<EncabezadoLiquidacion[]>> {
    const url = `${this.apiUrl}/monitor-viajes/caja`;

    let params: any = {};
    if (filtros) {
      if (filtros.sociedad) params.sociedad = filtros.sociedad;
      if (filtros.fechaDesde) params.fechaDesde = filtros.fechaDesde;
      if (filtros.fechaHasta) params.fechaHasta = filtros.fechaHasta;
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.nroLiq) params.nroLiq = filtros.nroLiq;
    }

    return this.HttpClient.get<ResponseModel<EncabezadoLiquidacion[]>>(url, { params });
  }

  /**
   * Obtiene el detalle de una caja chica por número de liquidación
   */
  getDetalleCajaChica(nroLiq: string): Observable<ResponseModel<DetalleCajaChica>> {
    const url = `${this.apiUrl}/contabilizar/gastos/cajachica/detalle/${nroLiq}`;
    return this.HttpClient.get<ResponseModel<DetalleCajaChica>>(url);
  }

  /**
   * Contabiliza los gastos de caja chica
   */
  contabilizarCajaChica(payload: TablaDetalle): Observable<ResponseModel<any>> {
    const url = `${this.apiUrl}/contabilizar/gastos/cajachica`;
    return this.HttpClient.post<ResponseModel<any>>(url, payload);
  }
}
