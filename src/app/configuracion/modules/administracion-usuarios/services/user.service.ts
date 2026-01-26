import { Injectable } from '@angular/core';
import {
  Observable
} from "rxjs";
import {
  Config
} from "@root/config";
import {
  HttpClient
} from "@angular/common/http";
import {
  ResponseModel
} from "@root/shared/ResponseModel";
import {
  UserModel
} from "@root/configuracion/modules/administracion-usuarios/models/UserModels";

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }

  getUsers():Observable<ResponseModel<UserModel[]>>{

    let url=this.apiUrl+"/user-management/users"
    return this.httpClient.get<ResponseModel<UserModel[]>>(url);

  }
  agregarUsuario(nombres_actualizar:string,apellido_actualizar:string,doc_actualizar:string,usuario_actualizar:string,correo_actualizar:string,
                 empresa_actualizar:string,tipo_usuario:string,accesos:any[],clave_actualizar:string,idusuarioactualizar:string):Observable<any>{





    let url="usuarios/actualizarDatos";


    const formData=new FormData();
    formData.append("nombres_actualizar",nombres_actualizar);
    formData.append("idusuario_actualizar",idusuarioactualizar);
    formData.append("apellido_actualizar",apellido_actualizar)
    formData.append("doc_actualizar",doc_actualizar)
    formData.append("usuario_actualizar",usuario_actualizar)
    formData.append("correo_actualizar",correo_actualizar)
    formData.append("empresa_actualizar",empresa_actualizar)
    formData.append("tipo_usuario",tipo_usuario)
    formData.append("clave_actualizar",clave_actualizar)
    let s = accesos.join(",");
    formData.append("accesos",s);




    return this.httpClient.post<any>(url,formData);


  }
  cambiarClave(idUsuario:any,newPassword:string):Observable<any>{

    const formData= new FormData();
    formData.append("idUsuario_clave",idUsuario);
    formData.append("nueva_clave",newPassword);
    let url="usuarios/cambiarClave";
    return this.httpClient.post(url,formData);
  }
  changeEstadoUsuario(idusuario:string,estado:string):Observable<any>{


    let url="usuarios/habilitarDesabilitar"


    return this.httpClient.post(url,`${idusuario},${estado}`)

  }
  getEmpresas():Observable<ResponseModel<any[]>>{
    const url = this.apiUrl + "/user-management/companies";
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  getAreas():Observable<ResponseModel<string[]>>{
    const url = this.apiUrl + "/user-management/areas";
    return this.httpClient.get<ResponseModel<string[]>>(url);
  }

  getModules():Observable<ResponseModel<any[]>>{
    const url = this.apiUrl + "/modules/allmodules";
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  updateUser(payload: any):Observable<ResponseModel<any>> {
    const url = this.apiUrl + "/user-management";
    return this.httpClient.put<ResponseModel<any>>(url, payload);
  }
  createUser(payload: any):Observable<ResponseModel<any>> {
    const url = this.apiUrl + "/user-management";
    return this.httpClient.post<ResponseModel<any>>(url, payload);
  }
}
