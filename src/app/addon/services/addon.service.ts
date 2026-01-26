import { Injectable } from '@angular/core';
import {Config} from "@root/config";
import {HttpClient, HttpEventType} from "@angular/common/http";
import {catchError, Observable, of} from "rxjs";
import {map} from "rxjs/operators";
import {ResponseModel} from "@root/shared/ResponseModel";

@Injectable({
  providedIn: 'root'
})
export class AddonService {


  private readonly apiUrl: string = Config.API_URL_ADDON;

  constructor(private http: HttpClient) {
  }

  subirAddon(data: any): Observable<{ progress: number, done: boolean, message: string }> {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]:[string,any]) => {


      formData.append(key, value);

    });

    return new Observable(observer => {
      this.http.post(this.apiUrl+'/addons/creacion/upload', formData, {
        reportProgress: true,
        observe: 'events'
      }).pipe(
        map(event => {
          if (event.type === HttpEventType.UploadProgress && event.total) {
            const progress = Math.round((100 * event.loaded) / event.total);
            observer.next({ progress, done: false, message: '' });
          } else if (event.type === HttpEventType.Response) {
            observer.next({ progress: 100, done: true, message: event.body as string });
            observer.complete();
          }
        }),
        catchError(err => {
          observer.error(err);
          return of();
        })
      ).subscribe();
    });
  }

  obtenerAddons(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/addons/lista`);
  }

  editarAddon(id: number, datos: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/addons/editar/${id}`, datos);
  }

  activarVersion(versionId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/addons/activar/${versionId}`, {});
  }

  desactivarVersion(versionId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/addons/desactivar/${versionId}`, {});
  }

  subirNuevaVersion(formData: FormData,id:number): Observable<ResponseModel<any>> {
    return this.http.post<ResponseModel<any>>(`${this.apiUrl}/addons/nuevaversion/${id}`, formData);
  }
  guardarVersion(formData:FormData,id:number): Observable<ResponseModel<any>> {
    return this.http.post<ResponseModel<any>>(`${this.apiUrl}/addons/guardarversion/${id}`, formData);
  }
  obtenerBundle(nombre: string, archivo: string): Observable<string> {
    const body = { nombre, archivo };

    return this.http.post(this.apiUrl + '/addons/public/angular/bundle', body, {
      responseType: 'text',   // Importante: el contenido será JS, CSS, etc.
      observe: 'response'     // Por si necesitas leer Content-Type dinámico
    }).pipe(
      map(response => response.body ?? '')
    );
  }


}
