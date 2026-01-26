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
    FormControl
} from "@angular/forms";
import {
    ResponseModel
} from "@root/shared/ResponseModel";

@Injectable({
    providedIn: 'root'
})
export class EnviarCorreoCommandService {

    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }


    enviarCorreRecepcion(idCorreo: FormControl<any>, cuerpoCorreo: FormControl<string | null>, destinatario: FormControl<string | null>, cuerpoOculto: FormControl<string | null>, asunto_correo: FormControl<any>, correos_copia: FormControl<string | null>): Observable<any> {
        const url = `${this.apiUrl}/bandeja/enviar`;
        return this.httpClient.post(url, {
            idCorreo,
            cuerpoCorreo,
            destinatario,
            cuerpoOculto,
            asunto_correo,
            correos_copia
        });


    }

    enviarCorreoRecepcionManual(payload:any):Observable<ResponseModel<any>>{
        const url = `${this.apiUrl}/email/send`;
        return this.httpClient.post<ResponseModel<any>>(url, payload);
    }

    consultarCorreo(ruc: any):Observable<ResponseModel<any>> {
        const url = `${this.apiUrl}/bandeja/correo/${ruc}`;
        return this.httpClient.get<ResponseModel<any>>(url);
    }
    enviarCorreoAnalista(body: any, idcorreo: any): Observable<any> {

        let url = "reporte/enviarCorreo";

        let correos_copia = body.correos_copia.join(",");
        let destinatario = body.destinatario;
        let idemail = idcorreo;
        let cuerpoCorreo = "";
        let cuerpooculto = body.cuerpoOculto;

        const formData = new FormData();
        formData.append("idCorreo", idemail);
        formData.append("cuerpoCorreo", cuerpoCorreo);
        formData.append("destinatario", destinatario);
        formData.append("cuerpoOculto", cuerpooculto);
        formData.append("correos_copia", correos_copia);

        return this.httpClient.post(url, formData);

    }
}
