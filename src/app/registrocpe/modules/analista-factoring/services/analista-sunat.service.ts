import { Injectable } from '@angular/core';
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
  DetalleAnalistaFactoringModel
} from "@root/registrocpe/modules/analista-factoring/models/DetalleAnalistaFactoringModel";

@Injectable({
  providedIn: 'root'
})
export class AnalistaSunatService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private http: HttpClient) {
  }

  getDetallesNuevoFactoring(comprobante:string,ruc:string,codcpe:string,item:any): Observable<ResponseModel<DetalleAnalistaFactoringModel[]>> {

    return this.http.get<ResponseModel<DetalleAnalistaFactoringModel[]>>(`${this.apiUrl}/factoring/analista?comprobante=${comprobante}&ruc=${ruc}&cod_cpe=${codcpe}`).pipe(map((value: any) => {
      item.dataextra = value.data;
      return item;
    }));
  }

  cargarFactoringData(tipo:string): Observable<any> {
    let urlApi: string = `${this.apiUrl}/factoring/analista/${tipo}`;
    return this.http.get(urlApi);
  }
  conformidad(id:number){

    return this.http.post('factoring/conformidad/'+id,null);

  }
  disconformidad(payload:any){

    return this.http.post('factoring/disconformidad',payload);
  }
  cargarDetalles(id:number){

    return this.http.get('factoring/detalles/'+id);
  }

  cargarDetalleFactoring(id:any):Observable<ResponseModel<any>> {
    return this.http.get<ResponseModel<any>>(this.apiUrl+"/factoring/analista/detalle/"+id);
  }

  getCorreosLista(id:any):Observable<ResponseModel<any[]>> {

    return this.http.get<ResponseModel<any[]>>(`${this.apiUrl}/factoring/analista/correo/${id}`)

  }
}
