import { Injectable } from '@angular/core';
import {
  Config
} from "@root/config";
import {
  HttpClient
} from "@angular/common/http";
import {
  map,
  Observable,
  retry,
  timer
} from "rxjs";
import {
  ResponseModel
} from "@root/shared/ResponseModel";
import {
  AnalistaModel, AnalistaNCNDModel,
  DetalleAnalistaModel,
  EmpresasAnalistaModel,
  MensajeAnalistaModel
} from "@root/registrocpe/modules/analista/models/AnalistaModel";
import {
  CorreosAnalistaModel
} from "@root/registrocpe/modules/analista/models/CorreosAnalistaModel";

@Injectable({
  providedIn: 'root'
})
export class AnalistaQueryService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  /**
   * Converts date from DD/MM/YYYY to YYYY-MM-DD for SQL Server compatibility
   */
  private convertToSQLFormat(date: string): string {
    // Check if already in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date;
    }
    // Convert DD/MM/YYYY to YYYY-MM-DD
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
      const [day, month, year] = date.split('/');
      return `${year}-${month}-${day}`;
    }
    // Return as-is if format is unexpected
    return date;
  }

  getAnalista(desde: string, hasta: string, ruc: string[]): Observable<ResponseModel<AnalistaModel[]>> {

    const payload = {
      ini: desde,
      fin: hasta,
      ruc: ruc
    };
    console.log('=== Sending to /analista ===', payload);

    return this.httpClient.post<ResponseModel<AnalistaModel[]>>(`${this.apiUrl}/analista`, payload).pipe(map(value => {
      value.data.forEach(value1 => {


        if (value1.prefix == "L13") {
          if (value1.codigoNota != null) {
            value1.codigoNota = "NC" + value1.codigoNota;
          } else {
            value1.codigoNota = "";
          }
        }
        if (value1.prefix == "L14") {
          if (value1.codigoNota != null) {
            value1.codigoNota = "ND" + value1.codigoNota;
          } else {
            value1.codigoNota = "";
          }
        }

        // Promover prefijo desde detalles (Siempre preferimos el de los detalles internos)
        const validPrefixes = value1.detalles?.map((d: DetalleAnalistaModel) => d.datosXml?.prefijo).filter((p: string | undefined) => p != null && p !== '') || [];
        if (validPrefixes.length > 0) {
          const oldPrefix = value1.prefix;
          value1.prefix = validPrefixes[validPrefixes.length - 1]!;
          if (oldPrefix !== value1.prefix) {
            console.log(`[Promotion] Item ${value1.comprobante}: ${oldPrefix} -> ${value1.prefix}`);
          }
        }

        if (value1.prefix == null || value1.prefix == "") {
          value1.prefix = 'INC';
        }
        if (value1.referencia) {
          value1.referencia = value1.referencia.trim();
        }
      })
      return value;
    }))
  }
  getAnalistaNCND(desde: string, hasta: string, ruc: string[]): Observable<ResponseModel<AnalistaNCNDModel[]>> {



    return this.httpClient.post<ResponseModel<AnalistaNCNDModel[]>>(`${this.apiUrl}/analista/ncnd`, {
      ini: desde,  // Keep DD/MM/YYYY format
      fin: hasta,  // Keep DD/MM/YYYY format
      ruc: ruc
    }).pipe(map(value => {
      value.data.forEach(value1 => {

        if (value1.prefix == "L13") {
          value1.codigoNota = "NC" + value1.codigoNota;
        }
        if (value1.prefix == "L14") {
          value1.codigoNota = "ND" + value1.codigoNota;
        }

        // Promover prefijo en NCND también
        const validPrefixes = value1.detalles?.map((d: DetalleAnalistaModel) => d.datosXml?.prefijo).filter((p: string | undefined) => p != null && p !== '') || [];
        if (validPrefixes.length > 0) {
          value1.prefix = validPrefixes[validPrefixes.length - 1]!;
        }

        if (value1.prefix == null || value1.prefix == "") {
          value1.prefix = 'INC';
        }

        value1.tiponuevo = value1.codComprobante;
        value1.umbral = "-1";
        value1.par = false;
        value1.parestado = value1.statusFinal
      })
      return value;
    }))
  }

  getDetalleAnalista(comprobante: string, ruc: string, codcompro: string, id: any, item: any, actives: number[] = []): Observable<ResponseModel<DetalleAnalistaModel[]>> {
    return this.httpClient.post<ResponseModel<DetalleAnalistaModel[]>>(`${this.apiUrl}/analista/detalle`, {
      comprobante: comprobante,
      ruc: ruc,
      codComprobante: codcompro
    }).pipe(map((value: ResponseModel<DetalleAnalistaModel[]>) => {
      value.data.forEach((value1: DetalleAnalistaModel, index: number) => {

        if (value.data.map(bb => bb.datosXml.abierto).includes(1) || value.data.map(bb => bb.datosXml.abierto).includes(2)) {
          //get first item abierto 1 or 2 and set active to true
          if (value1.datosXml.abierto == 1 || value1.datosXml.abierto == 2) {
            value1.active = true;
          }


        } else {
          if (index == 0) {
            value1.active = true;

          }
        }
      })



      item.detalles = value.data;
      return item;
    }));
  }
  getEmpresasAnalista(): Observable<ResponseModel<EmpresasAnalistaModel[]>> {
    return this.httpClient.get<ResponseModel<EmpresasAnalistaModel[]>>(`${this.apiUrl}/analista/empresas`);
  }
  getMensajes(): Observable<ResponseModel<MensajeAnalistaModel[]>> {
    return this.httpClient.get<ResponseModel<MensajeAnalistaModel[]>>(`${this.apiUrl}/analista/mensajes`);
  }


  getCorreoByRuc(ruc: any): Observable<ResponseModel<string[]>> {
    return this.httpClient.get<ResponseModel<string[]>>(`${this.apiUrl}/analista/correos/${ruc}`);
  }
  loadByItem(comprobante: string, ruc: string, codcompra: string): Observable<ResponseModel<AnalistaModel[]>> {
    return this.httpClient.post<ResponseModel<AnalistaModel[]>>(`${this.apiUrl}/analista/item`, {
      comprobante,
      ruc,
      codcompra
    }).pipe(
      // Reintentar hasta 3 veces con un pequeño retraso si ocurre un error (como deadlock)
      map(value => {
        value.data.forEach(value1 => {
          if (value1.prefix == "L13") {
            if (value1.codigoNota != null) {
              value1.codigoNota = "NC" + value1.codigoNota;
            } else {
              value1.codigoNota = "";
            }
          }
          if (value1.prefix == "L14") {
            if (value1.codigoNota != null) {
              value1.codigoNota = "ND" + value1.codigoNota;
            } else {
              value1.codigoNota = "";
            }
          }

          // Promover prefijo en loadByItem (crítico tras validación)
          const validPrefixes = value1.detalles?.map((d: DetalleAnalistaModel) => d.datosXml?.prefijo).filter((p: string | undefined) => p != null && p !== '') || [];
          if (validPrefixes.length > 0) {
            const oldPrefix = value1.prefix;
            value1.prefix = validPrefixes[validPrefixes.length - 1]!;
            console.log(`[Promotion-Load] Item ${value1.comprobante}: ${oldPrefix} -> ${value1.prefix}`);
          }

          if (value1.prefix == null || value1.prefix == "") {
            value1.prefix = 'INC';
          }

          // Sincronizar datosXml.prefijo <- prefix raíz (el backend a veces no actualiza datosXml.prefijo)
          if (value1.prefix && value1.prefix !== 'INC' && value1.detalles) {
            value1.detalles.forEach((d: DetalleAnalistaModel) => {
              if (d.datosXml && (!d.datosXml.prefijo || d.datosXml.prefijo === '')) {
                d.datosXml.prefijo = value1.prefix;
                console.log(`[Sync-Prefijo] ${value1.comprobante}: datosXml.prefijo set to ${value1.prefix}`);
              }
            });
          }

          if (value1.referencia) {
            value1.referencia = value1.referencia.trim()
          }
        })
        return value;
      }),
      retry({ count: 3, delay: 2000 })
    )
  }

  getCorreosLista(comprobante: string, ruc: string, codcompra: string, idemail: number): Observable<ResponseModel<CorreosAnalistaModel[]>> {
    return this.httpClient.get<ResponseModel<CorreosAnalistaModel[]>>(`${this.apiUrl}/analista/correo/${idemail}?comprobante=${comprobante}&ruc=${ruc}&codcomprobante=${codcompra}`);
  }
}
