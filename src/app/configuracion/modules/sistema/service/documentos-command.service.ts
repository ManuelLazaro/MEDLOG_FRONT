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
    DocumentosModel
} from "@root/configuracion/modules/sistema/models/DocumentosModel";
import {
    Observable
} from "rxjs";
import {
    ResponseModel
} from "@root/shared/ResponseModel";

@Injectable({
    providedIn: 'root'
})
export class DocumentosCommandService {
    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    guardarDocumentos(payload: DocumentosModel): Observable<ResponseModel<any>> {

        return this.httpClient.post<ResponseModel<DocumentosModel[]>>(`${this.apiUrl}/configuracion/resources/documentos`, payload);

    }
    eliminar(id:number){
        return this.httpClient.delete<ResponseModel<any>>(`${this.apiUrl}/configuracion/resources/documentos/${id}`);
    }

}
