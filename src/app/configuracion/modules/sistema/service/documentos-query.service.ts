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
    DocumentosModel
} from "@root/configuracion/modules/sistema/models/DocumentosModel";

@Injectable({
    providedIn: 'root'
})
export class DocumentosQueryService {

    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    getDocumentos(): Observable<ResponseModel<DocumentosModel[]>> {
        return this.httpClient.get<ResponseModel<DocumentosModel[]>>(`${this.apiUrl}/configuracion/resources/documentos`);
    }
}
