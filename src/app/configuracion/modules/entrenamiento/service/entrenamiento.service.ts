import {
  Injectable
} from '@angular/core';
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
  Config
} from "@root/config";
import {
    ContenidoEntrenamientoResponse,
    Intent
} from "@root/configuracion/modules/entrenamiento/models/etiquetasEntrenamientoModel";


@Injectable({
    providedIn: 'root'
})
export class EntrenamientoService {

    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    cargarContenido(): Observable<ResponseModel<ContenidoEntrenamientoResponse>> {

        const url = `${this.apiUrl}/entrenamiento/contenido`;
        return this.httpClient.get<ResponseModel<ContenidoEntrenamientoResponse>>(url);
    }

    entrenar(id: any,tag:string): Observable<ResponseModel<any>> {
        const url = `${this.apiUrl}/entrenamiento/entrenar/${id}`;
        return this.httpClient.post<ResponseModel<any>>(url, null);
    }
    entrenarTodo(){
        const url = `${this.apiUrl}/entrenamiento/entrenar`;
        return this.httpClient.post<ResponseModel<any>>(url, null);
    }

    generarJSON(id:number,tag:string):Observable<ResponseModel<any>>{

        return this.httpClient.post<ResponseModel<any>>(`${this.apiUrl}/entrenamiento/generarjson/${tag}/${id}`,null);

    }



    cargarEtiquetas():Observable<ResponseModel<any>> {
        const url = `${this.apiUrl}/entrenamiento/etiquetas`;
        return this.httpClient.get<ResponseModel<any>>(url);
    }
}
