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
  DatosDashboardModel
} from "@root/main/modules/dashboard/models/DatosDashboardModel";




export interface ModulePayload {

  id: number
  name: string
  enabled: boolean
  attributes: Array<{
    name: string
    value: string
  }>
  createAt: string
  groupName: string

}
export interface Module {
  id: number
  e: boolean
  icon: string
  bottomText: string
  colorIcon: string
  topTitle: string
  topSubTitle: string
  path: string
  sub_sistema: boolean
  oculto: boolean,
  addon: string,
  component: string
}

export interface ModuleDataPayload {

  modulos: ModulePayload[];
  default: string

}


@Injectable({
  providedIn: 'root'
})
export class ModulesService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private http: HttpClient) {
  }

  getModules(payload: any[]): Observable<ResponseModel<ModuleDataPayload>> {
    const url = `${this.apiUrl}/modules`;
    return this.http.post(url, payload).pipe(map((res: any) => res));
  }

  cargarDatos(id: Number): Observable<ResponseModel<DatosDashboardModel[]>> {

    const url = `${this.apiUrl}/modules/${id}`;
    return this.http.get(url).pipe(map((res: any) => res));
  }
  cargarUsuarioxContabilizacion() {
    const url = `${this.apiUrl}/modules/usuarios-contabilizaciones`;
    return this.http.get(url).pipe(map((res: any) => res));
  }
}
