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
export class ServicesService {

    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    getServicios():Observable<ResponseModel<any[]>> {
        const url = `${this.apiUrl}/jobs`;
        return this.httpClient.get<ResponseModel<any[]>>(url);
    }

    cambiarDatos(payload:any):Observable<ResponseModel<any>> {
        const url = `${this.apiUrl}/jobs`;
        return this.httpClient.put<ResponseModel<any>>(url,payload);
    }

    ejecutarManual(id: number):Observable<any> {

        const url = `${this.apiUrl}/jobs/${id}`;
        return this.httpClient.get(url);
    }
}
