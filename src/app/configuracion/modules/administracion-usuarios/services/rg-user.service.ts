import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseModel } from '@root/shared/ResponseModel';
import {
  RgUser,
  RgPasswordReset,
  RoleSistema,
  ObjetoSistema,
  Sociedad,
  UsuarioRolObjetoSociedad,
  UsuarioCreateRequest,
  UsuarioUpdateRequest,
  PermisoCreateRequest,
  UsuarioSearchRequest,
  ValidationResponse,
  BulkOperationRequest,
  BulkOperationResponse,
  DashboardStats,
  AuditLog,
  CatalogosResponse
} from '../models/administracion-usuarios.models';
import {Config} from "@root/config";

@Injectable({
  providedIn: 'root'
})
export class RgUserService {
  private baseUrl = Config.API_URL+'/api/admin';

  constructor(private http: HttpClient) {}

  // ========== APIs DE GESTIÓN DE USUARIOS ==========

  createUser(userData: UsuarioCreateRequest): Observable<ResponseModel<RgUser>> {
    return this.http.post<ResponseModel<RgUser>>(`${this.baseUrl}/users`, userData);
  }

  updateUser(userId: number, userData: UsuarioUpdateRequest): Observable<ResponseModel<RgUser>> {
    return this.http.put<ResponseModel<RgUser>>(`${this.baseUrl}/users/${userId}`, userData);
  }

  getAllUsers(page: number = 0, size: number = 50, search?: string, activo?: boolean, sociedad?: string): Observable<ResponseModel<any>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search) params = params.set('search', search);
    if (activo !== undefined) params = params.set('activo', activo.toString());
    if (sociedad) params = params.set('sociedad', sociedad);

    return this.http.get<ResponseModel<any>>(`${this.baseUrl}/users`, { params });
  }

  getUserById(userId: number): Observable<ResponseModel<RgUser>> {
    return this.http.get<ResponseModel<RgUser>>(`${this.baseUrl}/users/${userId}`);
  }

  activateUser(userId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/users/${userId}/activate`, {});
  }

  deactivateUser(userId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/users/${userId}/deactivate`, null);
  }

  resetPassword(userId: number): Observable<ResponseModel<any>> {
    return this.http.patch<ResponseModel<any>>(`${this.baseUrl}/users/${userId}/reset-password`,null);
  }

  // ========== APIs DE GESTIÓN DE ROLES ==========

  getAllRoles(): Observable<ResponseModel<RoleSistema[]>> {
    return this.http.get<ResponseModel<RoleSistema[]>>(`${this.baseUrl}/roles`);
  }

  createRole(roleData: Partial<RoleSistema>): Observable<ResponseModel<RoleSistema>> {
    return this.http.post<ResponseModel<RoleSistema>>(`${this.baseUrl}/roles`, roleData);
  }

  updateRole(roleId: number, roleData: Partial<RoleSistema>): Observable<ResponseModel<RoleSistema>> {
    return this.http.put<ResponseModel<RoleSistema>>(`${this.baseUrl}/roles/${roleId}`, roleData);
  }

  activateRole(roleId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/roles/${roleId}/activate`, {});
  }

  deactivateRole(roleId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/roles/${roleId}/deactivate`, {});
  }

  // ========== APIs DE GESTIÓN DE OBJETOS ==========

  getAllObjetos(): Observable<ResponseModel<ObjetoSistema[]>> {
    return this.http.get<ResponseModel<ObjetoSistema[]>>(`${this.baseUrl}/objetos`);
  }

  createObjeto(objetoData: Partial<ObjetoSistema>): Observable<ResponseModel<ObjetoSistema>> {
    return this.http.post<ResponseModel<ObjetoSistema>>(`${this.baseUrl}/objetos`, objetoData);
  }

  updateObjeto(objetoId: number, objetoData: Partial<ObjetoSistema>): Observable<ResponseModel<ObjetoSistema>> {
    return this.http.put<ResponseModel<ObjetoSistema>>(`${this.baseUrl}/objetos/${objetoId}`, objetoData);
  }

  activateObjeto(objetoId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/objetos/${objetoId}/activate`, {});
  }

  deactivateObjeto(objetoId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/objetos/${objetoId}/deactivate`, {});
  }

  // ========== APIs DE GESTIÓN DE SOCIEDADES ==========

  getAllSociedades(): Observable<ResponseModel<Sociedad[]>> {
    return this.http.get<ResponseModel<Sociedad[]>>(`${this.baseUrl}/sociedades`);
  }

  createSociedad(sociedadData: Partial<Sociedad>): Observable<ResponseModel<Sociedad>> {
    return this.http.post<ResponseModel<Sociedad>>(`${this.baseUrl}/sociedades`, sociedadData);
  }

  updateSociedad(sociedadId: number, sociedadData: Partial<Sociedad>): Observable<ResponseModel<Sociedad>> {
    return this.http.put<ResponseModel<Sociedad>>(`${this.baseUrl}/sociedades/${sociedadId}`, sociedadData);
  }

  activateSociedad(sociedadId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/sociedades/${sociedadId}/activate`, {});
  }

  deactivateSociedad(sociedadId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/sociedades/${sociedadId}/deactivate`, {});
  }

  // ========== APIs DE GESTIÓN DE PERMISOS ==========

  getPermisosByUsuario(userId: number): Observable<ResponseModel<UsuarioRolObjetoSociedad[]>> {
    return this.http.get<ResponseModel<UsuarioRolObjetoSociedad[]>>(`${this.baseUrl}/permisos/usuario/${userId}`);
  }

  createPermiso(permisoData: PermisoCreateRequest): Observable<ResponseModel<UsuarioRolObjetoSociedad>> {
    return this.http.post<ResponseModel<UsuarioRolObjetoSociedad>>(`${this.baseUrl}/permisos`, permisoData);
  }

  updatePermiso(permisoId: number, permisoData: Partial<PermisoCreateRequest>): Observable<ResponseModel<UsuarioRolObjetoSociedad>> {
    return this.http.put<ResponseModel<UsuarioRolObjetoSociedad>>(`${this.baseUrl}/permisos/${permisoId}`, permisoData);
  }

  deletePermiso(permisoId: number): Observable<ResponseModel<null>> {
    return this.http.delete<ResponseModel<null>>(`${this.baseUrl}/permisos/${permisoId}`);
  }

  activatePermiso(permisoId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/permisos/${permisoId}/activate`, {});
  }

  deactivatePermiso(permisoId: number): Observable<ResponseModel<null>> {
    return this.http.patch<ResponseModel<null>>(`${this.baseUrl}/permisos/${permisoId}/deactivate`, {});
  }

  // ========== APIs DE RECUPERACIÓN DE CONTRASEÑAS ==========

  getPasswordResets(page: number = 0, size: number = 50, usado?: boolean, email?: string): Observable<ResponseModel<any>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (usado !== undefined) params = params.set('usado', usado.toString());
    if (email) params = params.set('email', email);

    return this.http.get<ResponseModel<any>>(`${this.baseUrl}/password-reset`, { params });
  }

  generatePasswordReset(userId: number): Observable<ResponseModel<any>> {
    return this.http.post<ResponseModel<any>>(`${this.baseUrl}/password-reset/${userId}`, {});
  }

  // ========== APIs DE CATÁLOGOS ==========

  getCatalogoRoles(): Observable<ResponseModel<RoleSistema[]>> {
    return this.http.get<ResponseModel<RoleSistema[]>>(`${this.baseUrl}/catalogos/roles`);
  }

  getCatalogoObjetos(): Observable<ResponseModel<ObjetoSistema[]>> {
    return this.http.get<ResponseModel<ObjetoSistema[]>>(`${this.baseUrl}/catalogos/objetos`);
  }

  getCatalogoSociedades(): Observable<ResponseModel<Sociedad[]>> {
    return this.http.get<ResponseModel<Sociedad[]>>(`${this.baseUrl}/catalogos/sociedades`);
  }

  getAllCatalogos(): Observable<ResponseModel<CatalogosResponse>> {
    return this.http.get<ResponseModel<CatalogosResponse>>(`${this.baseUrl}/catalogos/all`);
  }

  // ========== APIs DE BÚSQUEDA AVANZADA ==========

  searchUsers(searchRequest: UsuarioSearchRequest): Observable<ResponseModel<any>> {
    return this.http.post<ResponseModel<any>>(`${this.baseUrl}/search/users`, searchRequest);
  }

  // ========== APIs DE VALIDACIÓN ==========

  validateUsername(username: string): Observable<ResponseModel<ValidationResponse>> {
    return this.http.get<ResponseModel<ValidationResponse>>(`${this.baseUrl}/validate/username/${username}`);
  }

  validateEmail(email: string): Observable<ResponseModel<ValidationResponse>> {
    return this.http.get<ResponseModel<ValidationResponse>>(`${this.baseUrl}/validate/email/${email}`);
  }

  // ========== APIs DE OPERACIONES MASIVAS ==========

  bulkActivateUsers(userIds: number[]): Observable<ResponseModel<BulkOperationResponse>> {
    return this.http.patch<ResponseModel<BulkOperationResponse>>(`${this.baseUrl}/users/bulk/activate`, { userIds });
  }

  bulkDeactivateUsers(userIds: number[]): Observable<ResponseModel<BulkOperationResponse>> {
    return this.http.patch<ResponseModel<BulkOperationResponse>>(`${this.baseUrl}/users/bulk/deactivate`, { userIds });
  }

  bulkResetPasswords(userIds: number[]): Observable<ResponseModel<BulkOperationResponse>> {
    return this.http.patch<ResponseModel<BulkOperationResponse>>(`${this.baseUrl}/users/bulk/reset-password`, { userIds });
  }

  bulkDeleteUsers(userIds: number[]): Observable<ResponseModel<BulkOperationResponse>> {
    return this.http.delete<ResponseModel<BulkOperationResponse>>(`${this.baseUrl}/users/bulk`, { body: { userIds } });
  }

  // ========== APIs DE EXPORTACIÓN E IMPORTACIÓN ==========

  exportUsers(format: 'excel' | 'csv' = 'excel', includePermisos: boolean = false): Observable<Blob> {
    let params = new HttpParams()
      .set('format', format)
      .set('includePermisos', includePermisos.toString());

    return this.http.get(`${this.baseUrl}/users/export`, {
      params,
      responseType: 'blob'
    });
  }

  exportPermisos(format: 'excel' | 'csv' = 'excel'): Observable<Blob> {
    let params = new HttpParams().set('format', format);

    return this.http.get(`${this.baseUrl}/permisos/export`, {
      params,
      responseType: 'blob'
    });
  }

  importUsers(file: File): Observable<ResponseModel<BulkOperationResponse>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<ResponseModel<BulkOperationResponse>>(`${this.baseUrl}/users/import`, formData);
  }

  downloadImportTemplate(format: 'excel' | 'csv' = 'excel'): Observable<Blob> {
    let params = new HttpParams().set('format', format);

    return this.http.get(`${this.baseUrl}/users/import/template`, {
      params,
      responseType: 'blob'
    });
  }

  // ========== APIs DE ESTADÍSTICAS Y DASHBOARD ==========

  getDashboardStats(): Observable<ResponseModel<DashboardStats>> {
    return this.http.get<ResponseModel<DashboardStats>>(`${this.baseUrl}/stats/dashboard`);
  }

  getActivityLogs(page: number = 0, size: number = 50, action?: string, userId?: number): Observable<ResponseModel<any>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (action) params = params.set('action', action);
    if (userId) params = params.set('userId', userId.toString());

    return this.http.get<ResponseModel<any>>(`${this.baseUrl}/audit/logs`, { params });
  }

  getUserActivity(userId: number, page: number = 0, size: number = 50): Observable<ResponseModel<any>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<ResponseModel<any>>(`${this.baseUrl}/users/${userId}/activity`, { params });
  }

  // ========== APIs DE CONFIGURACIÓN ==========

  updateSystemConfig(config: any): Observable<ResponseModel<any>> {
    return this.http.put<ResponseModel<any>>(`${this.baseUrl}/config`, config);
  }

  getSystemConfig(): Observable<ResponseModel<any>> {
    return this.http.get<ResponseModel<any>>(`${this.baseUrl}/config`);
  }

  // ========== APIs DE SINCRONIZACIÓN ==========

  syncWithSAP(): Observable<ResponseModel<any>> {
    return this.http.post<ResponseModel<any>>(`${this.baseUrl}/sync/sap`, {});
  }

  getSyncStatus(): Observable<ResponseModel<any>> {
    return this.http.get<ResponseModel<any>>(`${this.baseUrl}/sync/status`);
  }

  // ========== APIs DE REPORTES ==========

  generateUserReport(filters: any): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/reports/users`, filters, {
      responseType: 'blob'
    });
  }

  generatePermissionReport(filters: any): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/reports/permissions`, filters, {
      responseType: 'blob'
    });
  }

  generateActivityReport(filters: any): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/reports/activity`, filters, {
      responseType: 'blob'
    });
  }
}
