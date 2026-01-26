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
export class JobFactoringService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }


  cargarJobs():Observable<ResponseModel<any[]>>{

    const url=`${this.apiUrl}/jobs/factoring`
    return this.httpClient.get<ResponseModel<any[]>>(url);

  }

}
