import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";

import {
  map,
  Observable,
  timeout
} from "rxjs";
import {
  Config
} from "@root/config";
import {
  LoginModel
} from "@root/main/core/models/LoginModel";
import {
  ResponseModel
} from "@root/shared/ResponseModel";
import {
  SsoModel
} from "@root/main/shared/models/SsoModel";


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Nota: ya no cacheamos la URL en un campo para permitir override dinámico

  constructor(private http: HttpClient) {
  }

  sigIn(payload: LoginModel): Observable<any> {

    const url = `${Config.API_URL}/auth/login`;
    return this.http.post(url, payload).pipe(map((res: any) => res));
  }
  sigInSSO(): Observable<ResponseModel<SsoModel>> {
    const url = `http://localhost:4758/tokensso`;
    return this.http.get<ResponseModel<SsoModel>>(url)
        .pipe(
            timeout(10000)
        );
  }
  sigInSSODazzle(token:string){
    const url = `${Config.API_URL}/auth/loginsso`;
    return this.http.post(url, {token}).pipe(map((res: any) => res));
  }

  logout():Observable<ResponseModel<any>> {

    const url=`${Config.API_URL}/auth/logout`;
    return this.http.post<ResponseModel<any>>(url,null);
  }
}
