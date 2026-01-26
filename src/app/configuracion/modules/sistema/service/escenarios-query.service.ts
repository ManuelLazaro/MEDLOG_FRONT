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
  EscenarioModel
} from "@root/configuracion/modules/sistema/models/EscenarioModel";

@Injectable({
  providedIn: 'root'
})
export class EscenariosQueryService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  getEscenarios():Observable<ResponseModel<EscenarioModel[]>>{
    return this.httpClient.get<ResponseModel<EscenarioModel[]>>(`${this.apiUrl}/escenarios`);
  }

}
