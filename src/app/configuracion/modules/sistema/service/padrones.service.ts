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

@Injectable({
  providedIn: 'root'
})
export class PadronesService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  cargarTxt(formdata:FormData,objectname:string):Observable<ResponseModel<any>>{

    return this.httpClient.post<ResponseModel<any>>(`${this.apiUrl}/configuracion/padrones/cargar`, formdata);
  }

}
