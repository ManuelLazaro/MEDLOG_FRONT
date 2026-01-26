import { Injectable } from '@angular/core';
import {Config} from "@root/config";
import {HttpClient} from "@angular/common/http";
import {map, Observable} from "rxjs";
import {ResponseModel} from "@root/shared/ResponseModel";
import {ReporteContaFacturasUnaceModel} from "@root/registrocpe/modules/contabilizar/models/ReporteContaFacturasModel";

@Injectable({
  providedIn: 'root'
})
export class CargaManualService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  getCargasManuales(): Observable<ResponseModel<ReporteContaFacturasUnaceModel[]>> {
    const url = `${this.apiUrl}/carga/manual`;
    return this.httpClient.get <ResponseModel<any[]>>(url).pipe(map(response => {
      response.data = response.data.map(value => {
        value.open = false;
        value.nombre_archivo=value.nombreArchivo;
        value.fecha_carga = new Date(value.fechaCarga);
        value.cargado_por= value.cargadoPor;
        value.estado= value.estado;
        return value;
      })
      return response;
    }))
  }


  upload(files: File[]): Observable<ResponseModel<any>> {
    if (!files?.length) throw new Error('Proporciona al menos un archivo.');

    const endpoint   =   `${this.apiUrl}/carga/manual`;
    const fieldName  =  'files';
    const form       = new FormData();

    // agrega archivos
    for (const f of files) form.append(fieldName, f, f.name);
    return this.httpClient.post<ResponseModel<any>>(endpoint, form);
  }
}
