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
    Observable
} from "rxjs";
import {
    ResponseModel
} from "@root/shared/ResponseModel";
import {
    LevantarRechazoModel
} from "@root/registrocpe/modules/analista/models/LevantarRechazoModel";

@Injectable({
    providedIn: 'root'
})
export class AnalistaCommandService {

    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    validarRecepcion(idEmail: number): Observable<ResponseModel<boolean>> {
        return this.httpClient.post<ResponseModel<boolean>>(`${this.apiUrl}/analista/validarRecepcion/${idEmail}`, null);
    }

    validarSunat(idEmail: number): Observable<ResponseModel<boolean>> {
        return this.httpClient.post<ResponseModel<boolean>>(`${this.apiUrl}/analista/validarSunat/${idEmail}`, null);
    }

    validarSap(idEmail: number, comprobante: string): Observable<any> {
        return this.httpClient.post<ResponseModel<boolean>>(`${this.apiUrl}/analista/validarSap/${idEmail}/${comprobante}`, null);
    }


    levantarRechazo(payload: LevantarRechazoModel): Observable<ResponseModel<any>> {
        const url = `${this.apiUrl}/analista/rechazo`;
        return this.httpClient.post<ResponseModel<any>>(url, payload);
    }
    updateEstado(payload: any): Observable<ResponseModel<any>> {
        const url = `${this.apiUrl}/analista/ncndcambioestado`;
        return this.httpClient.post<ResponseModel<any>>(url, payload);
    }
}
