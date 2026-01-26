import { Injectable } from '@angular/core';
import {Config} from "@root/config";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {ResponseModel} from "@root/shared/ResponseModel";

@Injectable({
  providedIn: 'root'
})
export class RgServiceService {

  private readonly apiUrl: string = Config.API_URL;

  constructor(private httpClient: HttpClient) {
  }
  cargarAreasCargos(): Observable<ResponseModel<any[]>> {
    let url = `${this.apiUrl}/api/rg/configuracion/cargar-areas-cargos`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }
  crearAreasCargos(payload: any[]): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/configuracion/crear-areas-cargos`;
    return this.httpClient.post<ResponseModel<any>>(url, payload);
  }

  crearCargos(payload: any[]): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/configuracion/crear-cargos`;
    return this.httpClient.post<ResponseModel<any>>(url, payload);
  }

  cargarAreaCeco():Observable<ResponseModel<any>>{
    let url = `${this.apiUrl}/api/rg/configuracion/cargar-areas-ceco`;
    return this.httpClient.get<any>(url);
  }

  crearAreaCeco(payload: any[]) {
    let url = `${this.apiUrl}/api/rg/configuracion/crear-areas-ceco`;
    return this.httpClient.post<ResponseModel<any>>(url,payload);
  }

  crearArea(payload: any[]) {
    let url = `${this.apiUrl}/api/rg/configuracion/crear-area`;
    return this.httpClient.post<ResponseModel<any>>(url,payload);
  }

  cargarAreas():Observable<ResponseModel<any[]>>{
    let url = `${this.apiUrl}/api/rg/configuracion/cargar-areas`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  cargarRegistroAreaCeco():Observable<ResponseModel<any[]>>{
    let url = `${this.apiUrl}/api/rg/configuracion/registro-areas-ceco`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  obtenerAreas():Observable<ResponseModel<any[]>>{
    return this.cargarAreas();
  }

  obtenerAreasCeco():Observable<ResponseModel<any[]>>{
    return this.cargarRegistroAreaCeco();
  }

  obtenerAprobaciones():Observable<ResponseModel<any[]>>{
    let url = `${this.apiUrl}/api/rg/configuracion/aprobaciones`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  // ============ MÉTODOS PARA LIBERACIÓN Y APROBACIONES ============

  // Obtener usuarios para aprobadores
  getUsuarios(): Observable<ResponseModel<any[]>> {
    let url = `${this.apiUrl}/api/rg/usuarios`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  // Obtener objetos de liberación con sus reglas y pasos
  getObjetosLiberacion(): Observable<ResponseModel<any[]>> {
    let url = `${this.apiUrl}/api/rg/liberacion/objetos`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  // Obtener sociedades disponibles
  getSociedades(): Observable<ResponseModel<any[]>> {
    let url = `${this.apiUrl}/api/rg/configuracion/sociedades`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  // Guardar configuración completa de liberación
  guardarConfiguracionLiberacion(payload: any[]): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/configuracion`;
    return this.httpClient.post<ResponseModel<any>>(url, payload);
  }

  // Crear o actualizar objeto de liberación
  crearObjetoLiberacion(objeto: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/objeto`;
    return this.httpClient.post<ResponseModel<any>>(url, objeto);
  }

  // Actualizar objeto de liberación existente
  actualizarObjetoLiberacion(id: number, objeto: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/objeto/${id}`;
    return this.httpClient.put<ResponseModel<any>>(url, objeto);
  }

  // Eliminar objeto de liberación
  eliminarObjetoLiberacion(id: number): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/objeto/${id}`;
    return this.httpClient.delete<ResponseModel<any>>(url);
  }

  // Crear regla de liberación
  crearReglaLiberacion(regla: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/regla`;
    return this.httpClient.post<ResponseModel<any>>(url, regla);
  }

  // Actualizar regla de liberación
  actualizarReglaLiberacion(id: number, regla: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/regla/${id}`;
    return this.httpClient.put<ResponseModel<any>>(url, regla);
  }

  // Eliminar regla de liberación
  eliminarReglaLiberacion(id: number): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/regla/${id}`;
    return this.httpClient.delete<ResponseModel<any>>(url);
  }

  // Crear paso de liberación
  crearPasoLiberacion(paso: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/paso`;
    return this.httpClient.post<ResponseModel<any>>(url, paso);
  }

  // Actualizar paso de liberación
  actualizarPasoLiberacion(id: number, paso: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/paso/${id}`;
    return this.httpClient.put<ResponseModel<any>>(url, paso);
  }

  // Eliminar paso de liberación
  eliminarPasoLiberacion(id: number): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/paso/${id}`;
    return this.httpClient.delete<ResponseModel<any>>(url);
  }

  // Validar configuración de liberación
  validarConfiguracionLiberacion(payload: any): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/liberacion/validar`;
    return this.httpClient.post<ResponseModel<any>>(url, payload);
  }

  // Obtener instancias de liberación activas
  getInstanciasLiberacion(): Observable<ResponseModel<any[]>> {
    let url = `${this.apiUrl}/api/rg/liberacion/instancias`;
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  // Obtener tareas de aprobación pendientes
  getTareasAprobacion(idUsuario?: number): Observable<ResponseModel<any[]>> {
    let url = `${this.apiUrl}/api/rg/aprobacion/tareas`;
    if (idUsuario) {
      url += `?idUsuario=${idUsuario}`;
    }
    return this.httpClient.get<ResponseModel<any[]>>(url);
  }

  // Aprobar o rechazar tarea
  procesarTareaAprobacion(idTarea: number, decision: string, comentario?: string): Observable<ResponseModel<any>> {
    let url = `${this.apiUrl}/api/rg/aprobacion/procesar`;
    const payload = {
      idTarea,
      decision,
      comentario
    };
    return this.httpClient.post<ResponseModel<any>>(url, payload);
  }
}
