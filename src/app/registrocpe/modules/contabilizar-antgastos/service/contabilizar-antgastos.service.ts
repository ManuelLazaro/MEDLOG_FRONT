import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ResponseModel } from '@root/shared/ResponseModel';
import {
  ContabilizacionAntGastoModel,
  ContabilizacionAntGastosResponseModel,
  ContabilizarAntgastosModel
} from '../models/contabilizar-antgastos.model';
import { ContabilizarAntgastosRESTModel } from '../models/contabilizar-antgastos.model';
import { AntGastosMapper } from '../mapper/AntGastosMapper';
import { Config } from '@root/config';
@Injectable({
  providedIn: 'root'
})
export class ContabilizarAntgastosService {

  private readonly apiUrl: string = Config.API_URL+"/api/rg";
    //private readonly apiURL:string = "http://localhost:8080/api"
  constructor(private HttpClient: HttpClient) {

  }

  getAntgastos(): Observable<ResponseModel<ContabilizacionAntGastoModel>> {
      const url = `${this.apiUrl}/rendicion-anticipos`;
      return this.HttpClient.get<ResponseModel<ContabilizacionAntGastosResponseModel>>(url).pipe(
            map( value => {
              return {
                ...value,
                data: {
                  anticipos: AntGastosMapper.toArrayAntGastosModel(value.data.anticipos as ContabilizarAntgastosRESTModel[]),
                  clase_doc: value.data.clase_doc,
                  bloq_pago: value.data.bloq_pago,
                  cme: value.data.cme,
                  via_pago: value.data.via_pago
              }
            }}));


    }
}
