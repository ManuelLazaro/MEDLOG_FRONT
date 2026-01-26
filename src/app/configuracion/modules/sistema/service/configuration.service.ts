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
    TableConfigurationDefaultModel
} from "@root/configuracion/modules/sistema/models/TableConfigurationDefaultModel";
import {
    ResponseModel
} from "@root/shared/ResponseModel";

@Injectable({
    providedIn: 'root'
})
export class ConfigurationService {

    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    getTableConfiguration(tablename: string): Observable<ResponseModel<any[]>> {
        return this.httpClient.get<ResponseModel<any[]>>(`${this.apiUrl}/configuracion/resources/${tablename}`);
    }

    createTableConfiguration(tablename: string, data: TableConfigurationDefaultModel): Observable<ResponseModel<any>> {
        return this.httpClient.post<ResponseModel<any>>(`${this.apiUrl}/configuracion/resources/${tablename}`, data);
    }

    updateTableConfiguration(tablename: string, data: TableConfigurationDefaultModel): Observable<ResponseModel<any>> {
        return this.httpClient.put<ResponseModel<any>>(`${this.apiUrl}/configuracion/resources/${tablename}`, data);
    }

    deleteTableConfiguration(tablename: string, id: number): Observable<ResponseModel<any>> {
        return this.httpClient.delete<ResponseModel<any>>(`${this.apiUrl}/configuracion/resources/${tablename}/${id}`);
    }

    getMessagePerCompanyData():Observable<ResponseModel<any[]>> {

        return this.httpClient.get<ResponseModel<any[]>>(`${this.apiUrl}/configuracion/mensajes-automaticos/sociedad`);
    }
    getMessagePerCompanyDataParametros():Observable<ResponseModel<any[]>> {

        return this.httpClient.get<ResponseModel<any[]>>(`${this.apiUrl}/configuracion/mensajes-automaticos/sociedad/parametros`);
    }
    deleteMessagePerCompanyData(id:number):Observable<ResponseModel<any>> {
        return this.httpClient.delete<ResponseModel<any>>(`${this.apiUrl}/configuracion/mensajes-automaticos/sociedad/${id}`);
    }
    createMessagePerCompanyData(idempresa:number,idmensaje:number):Observable<ResponseModel<any>> {
        return this.httpClient.post<ResponseModel<any>>(`${this.apiUrl}/configuracion/mensajes-automaticos/sociedad/${idempresa}/${idmensaje}`,null);
    }
}
