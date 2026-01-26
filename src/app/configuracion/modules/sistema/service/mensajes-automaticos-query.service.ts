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
    map,
    Observable
} from "rxjs";
import {
    ResponseModel
} from "@root/shared/ResponseModel";
import {
    MensajeAutomaticoModel
} from "@root/configuracion/modules/sistema/models/MensajeAutomaticoModel";

import { html as beautify } from 'js-beautify';


@Injectable({
    providedIn: 'root'
})
export class MensajesAutomaticosQueryService {
    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }

    cargarMensajes(): Observable<ResponseModel<MensajeAutomaticoModel[]>> {
        const url = `${this.apiUrl}/configuracion/mensajes-automaticos`;
        return this.httpClient.get<ResponseModel<MensajeAutomaticoModel[]>>(url).pipe(map(value => {

            value.data.forEach(value1 => {
                const binaryString = atob(value1.cuerpo);
                const len = binaryString.length;
                const bytes = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }
                const decodedString = new TextDecoder().decode(bytes);
                value1.cuerpo = beautify(decodedString);
            })
            return value;
        }))
    }


}
