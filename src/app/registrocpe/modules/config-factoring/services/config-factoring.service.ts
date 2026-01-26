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
  ConfigFactoringModel
} from "@root/registrocpe/modules/config-factoring/models/ConfigFactoringModel";

@Injectable({
  providedIn: 'root'
})
export class ConfigFactoringService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  cargarConfigFactoring():Observable<ResponseModel<ConfigFactoringModel>>{
    return this.httpClient.get<ResponseModel<ConfigFactoringModel>>(`${this.apiUrl}/configuracion/factoring`);
  }
  guardarConfiFactoring(payload:any):Observable<ResponseModel<any>>{
    return this.httpClient.post<ResponseModel<any>>(`${this.apiUrl}/configuracion/factoring`,payload);
  }
}
