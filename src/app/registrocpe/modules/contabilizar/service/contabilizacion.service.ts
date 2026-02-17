import {
  Injectable
} from '@angular/core';
import {
  Config
} from "@root/config";
import {
  HttpClient
} from "@angular/common/http";
import {
  map,
  Observable,
  Subject
} from "rxjs";
import {
  ResponseModel
} from "@root/shared/ResponseModel";
import {
  ReporteContaFacturasModel,
  ReporteContaFacturasUnaceModel, ReporteLiquidacionesModel,
  ReporteServiciosPublicosModel, ReporteSolAnticipoModel
} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";
import {
  ComprobanteEntregasModel,
  DetalleComprobanteContaModel, DetalleComprobanteFB60ContaModel,
  DetalleServicioPublicoContaModel, DetalleSolAnticipoModel
} from "@root/registrocpe/modules/contabilizar/models/DetalleComprobanteContaModel";
import {
  ContabilizarFB60Model,
  ContabilizarModel
} from "@root/registrocpe/modules/contabilizar/models/ContabilizarModel";
import {
  datatextContabilizacion
} from "@root/registrocpe/modules/contabilizar/constants/datatestcontaiblizacion";
import {
  RechazoComprobanteModel
} from "@root/registrocpe/modules/contabilizar/models/RechazoComprobanteModel";

@Injectable({
  providedIn: 'root'
})
export class ContabilizacionService {
  private readonly apiUrl: string = Config.API_URL;
  
  // Subject para notificar actualizaciones automáticas
  private actualizarDatos$ = new Subject<{ tipo: string; datos: any }>();
  
  // Observable público para que los componentes se suscriban
  public onActualizarDatos$ = this.actualizarDatos$.asObservable();

  constructor(private httpClient: HttpClient) {
  }

  // Método privado para emitir notificaciones de actualización
  private notificarActualizacion(tipo: string, datos: any) {
    this.actualizarDatos$.next({ tipo, datos });
  }

  // Método PUT genérico para actualizar datos
  actualizarDatos(tipo: string, id: number, payload: any): Observable<ResponseModel<any>> {
    let url: string;
    
    switch(tipo) {
      case 'factura':
        url = `${this.apiUrl}/contabilizacion/facturas/${id}`;
        break;
      case 'solanticipo':
        url = `${this.apiUrl}/contabilizacion/solanticipo/${id}`;
        break;
      case 'consignacion':
        url = `${this.apiUrl}/contabilizacion/consignacion/${id}`;
        break;
      case 'servicios-publicos':
        url = `${this.apiUrl}/contabilizacion/servicios-publicos/${id}`;
        break;
      default:
        url = `${this.apiUrl}/contabilizacion/${tipo}/${id}`;
    }
    
    return this.httpClient.put<ResponseModel<any>>(url, payload).pipe(
      map(response => {
        if (response.success) {
          // Emitir notificación de actualización automática
          this.notificarActualizacion(tipo, { id, payload, resultado: response.data });
        }
        return response;
      })
    );
  }

  getReporteFacturasConta(): Observable<ResponseModel<ReporteContaFacturasModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/facturas`;
    return this.httpClient.get <ResponseModel<ReporteContaFacturasModel[]>>(url).pipe(map(response => {
      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }
  getReporteFacturasContafb06(): Observable<ResponseModel<ReporteContaFacturasModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/facturasfb06`;
    return this.httpClient.get <ResponseModel<ReporteContaFacturasModel[]>>(url).pipe(map(response => {
      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }
  getReporteFacturasContaLiquidaciones(): Observable<ResponseModel<ReporteLiquidacionesModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/liquidaciones`;
    return this.httpClient.get <ResponseModel<ReporteLiquidacionesModel[]>>(url).pipe(map(response => {
      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }

  getReporteSolicitudAnticipo(): Observable<ResponseModel<ReporteSolAnticipoModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/solanticipo`;
    return this.httpClient.get <ResponseModel<ReporteSolAnticipoModel[]>>(url).pipe(map(response => {
      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }

  getReporteExteriores(): Observable<ResponseModel<any[]>> {
    const url = `${this.apiUrl}/contabilizacion/compras-exteriores`;
    return this.httpClient.get <ResponseModel<ReporteContaFacturasModel[]>>(url).pipe(map(response => {
      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }

  getReporteFacturasContaConsignacion(): Observable<ResponseModel<ReporteContaFacturasModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/facturas-consignacion`;
    return this.httpClient.get <ResponseModel<ReporteContaFacturasModel[]>>(url).pipe(map(response => {

      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }
  getReporteFacturasUnacem(): Observable<ResponseModel<ReporteContaFacturasUnaceModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/facturas-unacem`;
    return this.httpClient.get <ResponseModel<ReporteContaFacturasUnaceModel[]>>(url).pipe(map(response => {

      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }

  getReporteServiciosPublicos(): Observable<ResponseModel<ReporteServiciosPublicosModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/servicios-publicos`;
    return this.httpClient.get <ResponseModel<ReporteServiciosPublicosModel[]>>(url).pipe(map(response => {

      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }
  getDetalleServiciosPublicos(payload:any,idEmail:number): Observable<ResponseModel<any>> {
    const url = `${this.apiUrl}/contabilizacion/servicios-publicos/sap/${idEmail}`;
    return this.httpClient.post<ResponseModel<DetalleServicioPublicoContaModel>>(url,payload);
  }

  getReporteReciboConta(): Observable<ResponseModel<ReporteContaFacturasModel[]>> {
    const url = `${this.apiUrl}/contabilizacion/recibos`;
    return this.httpClient.get <ResponseModel<ReporteContaFacturasModel[]>>(url).pipe(map(response => {

      response.data = response.data.map(value => {
        value.contabilizado = false;
        value.rechazada = false;
        value.open = false;
        return value;
      })
      return response;

    }))
  }

  getDetalleComprobante(comprobante: string, idEmail: number, ruc: string, codcomprobante: string,manual:string=''):Observable<ResponseModel<DetalleComprobanteContaModel>> {
    const url = `${this.apiUrl}/contabilizacion/facturas/${idEmail}?comprobante=${comprobante}&ruc=${ruc}&codcomprobante=${codcomprobante}&manual=${manual}`;
    return this.httpClient.get<ResponseModel<DetalleComprobanteContaModel>>(url).pipe(map(value => {

      if(value.success){
        value.data.detalleComprobante=value.data.detalleComprobante.map(value1 => {

          value1.quotas=JSON.parse(value1.quotas);
          value1.retencion=JSON.parse(value1.retencion);
          return value1;
        })
        value.data.detalleSap=value.data.detalleSap.map(value1 => {
          value1.open=true;
          return value1;

        })
      }
      return value;
    }))
  }
  getDetalleComprobanteFB60(comprobante: string, idEmail: number, ruc: string, codcomprobante: string,manual:string=''):Observable<ResponseModel<DetalleComprobanteFB60ContaModel>> {
    const url = `${this.apiUrl}/contabilizacion/facturas/${idEmail}?comprobante=${comprobante}&ruc=${ruc}&codcomprobante=${codcomprobante}&manual=${manual}`;
    return this.httpClient.get<ResponseModel<DetalleComprobanteFB60ContaModel>>(url).pipe(map(value => {

      if(value.success){
        value.data.detalleComprobante=value.data.detalleComprobante.map(value1 => {

          value1.quotas=JSON.parse(value1.quotas);
          value1.retencion=JSON.parse(value1.retencion);
          return value1;
        })
        value.data.detalleSap=value.data.detalleSap.map(value1 => {
          value1.open=true;
          return value1;

        })
      }
      return value;
    }))
  }
  getDetalleComprobanteAnticipo(id:number):Observable<ResponseModel<ComprobanteEntregasModel>> {
    const url = `${this.apiUrl}/contabilizacion/liquidacion-detalle/${id}`;
    return this.httpClient.get<ResponseModel<ComprobanteEntregasModel>>(url).pipe(map(value => {

      return value;
    }))
  }


  getDetalleSolAnticipo(idEmail: number):Observable<ResponseModel<DetalleSolAnticipoModel>> {
    const url = `${this.apiUrl}/contabilizacion/solanticipo/${idEmail}`;
    return this.httpClient.get<ResponseModel<DetalleSolAnticipoModel>>(url).pipe(map(value => {

      return value;
    }))
  }

  getDetalleComprobanteConsignacionPrd(comprobante: string, idEmail: number, ruc: string, codcomprobante: string):Observable<ResponseModel<DetalleComprobanteContaModel>> {
    const url = `${this.apiUrl}/contabilizacion/facturas/${idEmail}?comprobante=${comprobante}&ruc=${ruc}&codcomprobante=${codcomprobante}`;
    return this.httpClient.get<ResponseModel<DetalleComprobanteContaModel>>(url).pipe(map(value => {

      if(value.success){
        value.data.detalleComprobante=value.data.detalleComprobante.map(value1 => {

          value1.quotas=JSON.parse(value1.quotas);
          value1.retencion=JSON.parse(value1.retencion);
          return value1;
        })
        value.data.detalleSap=value.data.detalleSap.map(value1 => {
          value1.open=false;
          return value1;

        })
      }
      return value;
    }))
  }



  getDetalleServicioPublico(idEmail: number):Observable<ResponseModel<DetalleServicioPublicoContaModel>> {
    const url = `${this.apiUrl}/contabilizacion/servicios-publicos/${idEmail}`;
    return this.httpClient.get<ResponseModel<DetalleServicioPublicoContaModel>>(url).pipe(map(value => {

      value.data.detalleSap=value.data.detalleSap.map(value1 => {
        value1.open=true;
        return value1;

      })
      return value;
    }))
  }

  getDetalleArchivo(id:number){

    const url = `${this.apiUrl}/bandeja/archivo/`+id;
    return this.httpClient.get(url,{responseType: 'blob'});

  }
  getDetalleArchivoManual(id:number){

    const url = `${this.apiUrl}/bandeja/archivo/`+id+"/manual";
    return this.httpClient.get(url,{responseType: 'blob'});

  }

  contabilizar(payload:any):Observable<ResponseModel<ContabilizarModel[]>>{
    const url = `${this.apiUrl}/contabilizacion/contabilizar/facturas`;
    return this.httpClient.post<ResponseModel<ContabilizarModel[]>>(url,payload).pipe(
      map(response => {
        if (response.success) {
          // Emitir notificación de actualización automática
          this.notificarActualizacion('factura', { payload, resultado: response.data });
        }
        return response;
      })
    );
  }
  contabilizarFB60(payload:any):Observable<ResponseModel<ContabilizarFB60Model[]>>{
    const url = `${this.apiUrl}/contabilizacion/contabilizar/facturasfb60`;
    return this.httpClient.post<ResponseModel<ContabilizarFB60Model[]>>(url,payload);
  }

  crearModelo(payload:any):Observable<ResponseModel<any>>{
    const url = `${this.apiUrl}/contabilizacion/crearmodelo`;
    return this.httpClient.post<ResponseModel<any>>(url,payload);
  }
  cargarModelo(ruc:string):Observable<ResponseModel<any>>{
    const url = `${this.apiUrl}/contabilizacion/cargarmodelo/${ruc}`;
    return this.httpClient.get<ResponseModel<any>>(url);
  }

  contabilizarFB60Ant(payload:any):Observable<ResponseModel<ContabilizarFB60Model[]>>{
    const url = `${this.apiUrl}/contabilizacion/contabilizar/facturasfb60solant`;
    return this.httpClient.post<ResponseModel<ContabilizarFB60Model[]>>(url,payload);
  }

  contabilizarSolAnticipo(payload:any):Observable<ResponseModel<ContabilizarFB60Model[]>>{
    const url = `${this.apiUrl}/api/rg/contabilizar/solanticipo`;
    return this.httpClient.post<ResponseModel<ContabilizarFB60Model[]>>(url,payload).pipe(
      map(response => {
        if (response.success) {
          // Emitir notificación de actualización automática
          this.notificarActualizacion('solanticipo', { payload, resultado: response.data });
        }
        return response;
      })
    );
  }

  contabilizarConsignacion(payload:any):Observable<ResponseModel<ContabilizarModel[]>>{
    const url = `${this.apiUrl}/contabilizacion/contabilizar/consignacion`;
    return this.httpClient.post<ResponseModel<ContabilizarModel[]>>(url,payload);
  }
  rechazar(payload:RechazoComprobanteModel):Observable<ResponseModel<any>>{

    const url = `${this.apiUrl}/contabilizacion/rechazo`;
    return this.httpClient.post<ResponseModel<any>>(url,payload);
  }
}
